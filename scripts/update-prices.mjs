// Builds prices.json for the website and the browser extension.
// Run by GitHub Actions on a schedule (.github/workflows/prices.yml).
import { writeFileSync } from "node:fs";
import { BUILD, CHECKED, RATINGS_CHECKED, REGISTRARS, TLDS, BLOCKS, RDAP, FEE, FEE_TLDS, FEE_ADDED, TRANSFERS, MOVE_URLS, APP } from "./data.mjs";

const now = new Date().toISOString();
const today = now.slice(0, 10);
const allTlds = ["com", ...Object.keys(TLDS), ...Object.keys(BLOCKS)];

// Porkbun publishes this endpoint for use without a login. One call covers every extension.
let porkbun = null;
try {
  const res = await fetch("https://api.porkbun.com/api/json/v3/pricing/get", { signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw new Error("HTTP " + res.status);
  porkbun = (await res.json())?.pricing ?? null;
} catch (err) {
  console.log("Porkbun: live prices failed (" + err + ")");
}
function porkbunPrice(tld) {
  const p = porkbun?.[tld];
  const first = Number(p?.registration), renew = Number(p?.renewal);
  const transfer = Number(p?.transfer);
  return first > 0 && renew > 0 ? { first, renew, ...(transfer > 0 ? { transfer } : {}) } : null;
}
const cents = (x) => Math.round(x * 100) / 100;

// Registrars with an official price API, read only when its key is set as a repository
// secret. Each gives { tld: { first, renew, transfer } } at the yearly price it lists.
const OFFICIAL = {};
async function official(name, on, read) {
  if (!on) return;
  try {
    const got = await read(), ok = {};
    for (const t of allTlds) {
      const x = got[t], first = Number(x?.first), renew = Number(x?.renew), transfer = Number(x?.transfer);
      const hand = (t === "com" ? REGISTRARS : TLDS[t] ?? BLOCKS[t]?.rows ?? []).find((r) => r.name === name);
      if (!hand || !(first > 0) || !(renew > 0)) continue;
      // A renewal price far from the last one read by hand is more likely a fault than a change.
      const ratio = renew * (BLOCKS[t]?.years ?? 1) / hand.renew;
      if (ratio < 0.6 || ratio > 1.7) { console.log(name + " ." + t + ": ignored " + renew + ", last read " + hand.renew); continue; }
      ok[t] = { first, renew, ...(transfer > 0 ? { transfer } : {}) };
    }
    OFFICIAL[name] = ok;
    console.log(name + ": live prices for " + Object.keys(ok).join(", "));
  } catch (err) {
    console.log(name + ": live prices failed (" + err.message + ")");
  }
}
const getJson = async (url, headers = {}) => {
  const res = await fetch(url, { headers, signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error("HTTP " + res.status);
  return res.json();
};
const { NAMESILO_KEY, NAMECOM_USER, NAMECOM_TOKEN } = process.env;
await official("NameSilo", NAMESILO_KEY, async () => {
  const { reply } = await getJson("https://www.namesilo.com/api/getPrices?version=1&type=json&key=" + encodeURIComponent(NAMESILO_KEY));
  if (String(reply?.code) !== "300") throw new Error("code " + reply?.code);
  return Object.fromEntries(allTlds.map((t) => [t, { first: reply[t]?.registration, renew: reply[t]?.renew, transfer: reply[t]?.transfer }]));
});
await official("Name.com", NAMECOM_USER && NAMECOM_TOKEN, async () => {
  const j = await getJson("https://api.name.com/core/v1/tldpricing?duration=1&perPage=1000&tlds=" + allTlds.join(","),
    { Authorization: "Basic " + Buffer.from(NAMECOM_USER + ":" + NAMECOM_TOKEN).toString("base64") });
  return Object.fromEntries((j.pricing ?? []).map((x) => [x.tld, { first: x.registrationRetailPrice, renew: x.renewalRetailPrice, transfer: x.transferInRetailPrice }]));
});
// Adds the transfer price, and the ICANN fee where the registrar charges it on top, so
// every figure in the feed is what the checkout asks for.
function finish(row, tld) {
  const r = { ...row };
  const t = TRANSFERS[r.name]?.[tld];
  if (t) r.transfer = t;
  const now1 = OFFICIAL[r.name]?.[tld];
  if (now1) {
    const years = BLOCKS[tld]?.years ?? 1;
    r.first = cents(now1.first * years);
    r.renew = cents(now1.renew * years);
    // How an API lists a transfer that adds two years is not stated, so that one stays as read by hand.
    if (now1.transfer && years === 1) r.transfer = now1.transfer;
    r.note = r.first < r.renew * 0.95 ? "sale price" : "";
    delete r.prepaid;
  }
  if (FEE_TLDS.includes(tld) && FEE_ADDED.includes(r.name)) {
    for (const k of ["first", "renew", "transfer"]) if (r[k]) r[k] = cents(r[k] + FEE);
    if (r.promo) r.promo = { ...r.promo, price: cents(r.promo.price + FEE) };
    if (r.prepaid) r.prepaid = Object.fromEntries(Object.entries(r.prepaid).map(([n, v]) => [n, cents(v + FEE * Number(n))]));
    r.fee = FEE;
  }
  return r;
}

// .com keeps its own list, which also carries each registrar's link and rating.
const registrars = REGISTRARS.map((r) => {
  const row = { ...finish(r, "com"), live: false, checked: CHECKED };
  if (OFFICIAL[r.name]?.com) Object.assign(row, { live: true, checked: today });
  if (MOVE_URLS[r.name]) row.move = MOVE_URLS[r.name];
  if (r.name === "Porkbun") {
    const p = porkbunPrice("com");
    if (p) Object.assign(row, p, { live: true, checked: today });
  }
  return row;
});

const tlds = {};
for (const [tld, rows] of Object.entries(TLDS)) {
  tlds[tld] = rows.filter((r) => r.name !== "Porkbun").map((r) => ({ ...finish(r, tld), ...(OFFICIAL[r.name]?.[tld] ? { live: true, checked: today } : { live: false, checked: CHECKED }) }));
  const p = porkbunPrice(tld);
  if (p) tlds[tld].push({ name: "Porkbun", ...p, live: true, checked: today });
}

// Extensions sold in blocks of years. Porkbun lists these per year, so the block price is
// the yearly price times the block length.
const blocks = {};
for (const [tld, b] of Object.entries(BLOCKS)) {
  const rows = b.rows.map((r) => ({ ...finish(r, tld), ...(OFFICIAL[r.name]?.[tld] ? { live: true, checked: today } : { live: false, checked: b.checked }) }));
  const p = porkbunPrice(tld);
  if (p) {
    console.log("Porkbun ." + tld + " as listed:", p.first, p.renew);
    const block = (x) => Math.round(x * b.years * 100) / 100;
    rows.push({ name: "Porkbun", first: block(p.first), renew: block(p.renew), live: true, checked: today });
  }
  blocks[tld] = { years: b.years, rows };
}

// RDAP servers, refreshed from the IANA bootstrap list when it can be reached.
const rdap = { ...RDAP };
try {
  const res = await fetch("https://data.iana.org/rdap/dns.json", { signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw new Error("HTTP " + res.status);
  for (const [names, urls] of (await res.json()).services ?? []) {
    const url = (urls || []).find((u) => u.startsWith("https://"));
    if (!url) continue;
    for (const t of names) if (allTlds.includes(t)) rdap[t] = url.endsWith("/") ? url : url + "/";
  }
} catch (err) {
  console.log("IANA RDAP list failed, keeping fallbacks (" + err + ")");
}

writeFileSync("prices.json", JSON.stringify({ updated: now, build: BUILD, tld: "com", ratingsChecked: RATINGS_CHECKED, registrars, tlds, blocks, rdap, app: APP }, null, 2) + "\n");
console.log("wrote prices.json:", registrars.length, "registrars;", Object.entries(tlds).map(([t, r]) => t + " " + r.length).join(", "), "; rdap", Object.keys(rdap).join(","));
