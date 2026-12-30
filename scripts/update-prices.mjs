// Builds prices.json for the website and the browser extension.
// Run by GitHub Actions on a schedule (.github/workflows/prices.yml).
import { writeFileSync } from "node:fs";
import { BUILD, CHECKED, RATINGS_CHECKED, REGISTRARS, TLDS, BLOCKS, RDAP } from "./data.mjs";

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
  return first > 0 && renew > 0 ? { first, renew } : null;
}

// .com keeps its own list, which also carries each registrar's link and rating.
const registrars = REGISTRARS.map((r) => {
  const row = { ...r, live: false, checked: CHECKED };
  if (r.name === "Porkbun") {
    const p = porkbunPrice("com");
    if (p) Object.assign(row, p, { live: true, checked: today });
  }
  return row;
});

const tlds = {};
for (const [tld, rows] of Object.entries(TLDS)) {
  tlds[tld] = rows.filter((r) => r.name !== "Porkbun").map((r) => ({ ...r, live: false, checked: CHECKED }));
  const p = porkbunPrice(tld);
  if (p) tlds[tld].push({ name: "Porkbun", ...p, live: true, checked: today });
}

// Extensions sold in blocks of years. Porkbun lists these per year, so the block price is
// the yearly price times the block length.
const blocks = {};
for (const [tld, b] of Object.entries(BLOCKS)) {
  const rows = b.rows.map((r) => ({ ...r, live: false, checked: b.checked }));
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

writeFileSync("prices.json", JSON.stringify({ updated: now, build: BUILD, tld: "com", ratingsChecked: RATINGS_CHECKED, registrars, tlds, blocks, rdap }, null, 2) + "\n");
console.log("wrote prices.json:", registrars.length, "registrars;", Object.entries(tlds).map(([t, r]) => t + " " + r.length).join(", "), "; rdap", Object.keys(rdap).join(","));
