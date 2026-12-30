// Builds prices.json for the website and the browser extension.
// Run by GitHub Actions on a schedule (.github/workflows/prices.yml).
import { writeFileSync } from "node:fs";
import { CHECKED, RATINGS_CHECKED, REGISTRARS } from "./data.mjs";

// Live sources. Each returns { first, renew } for a standard .com, or throws.
// Add a registrar here once you have API access and have read its API terms.
const LIVE = {
  // Porkbun publishes this endpoint for use without a login.
  Porkbun: async () => {
    const res = await fetch("https://api.porkbun.com/api/json/v3/pricing/get", {
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) throw new Error("Porkbun HTTP " + res.status);
    const com = (await res.json())?.pricing?.com;
    const first = Number(com?.registration);
    const renew = Number(com?.renewal);
    if (!(first > 0) || !(renew > 0)) throw new Error("Porkbun: no .com price");
    return { first, renew };
  },
};

const now = new Date().toISOString();
const registrars = [];
for (const r of REGISTRARS) {
  const row = { ...r, live: false, checked: CHECKED };
  const source = LIVE[r.name];
  if (source) {
    try {
      const p = await source();
      row.first = p.first;
      row.renew = p.renew;
      row.live = true;
      row.checked = now.slice(0, 10);
      console.log(`${r.name}: live ${p.first} / ${p.renew}`);
    } catch (err) {
      console.log(`${r.name}: live price failed, keeping baseline (${err})`);
    }
  }
  registrars.push(row);
}
writeFileSync("prices.json", JSON.stringify({ updated: now, tld: "com", ratingsChecked: RATINGS_CHECKED, registrars }, null, 2) + "\n");
console.log("wrote prices.json with", registrars.length, "registrars");
