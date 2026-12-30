# DotPriceCheck - website and price feed

Live site: https://dotpricecheck.com/ 

- `index.html`, `about.html`, `terms.html`, `privacy.html`, `guides/`, `style.css`, `icon.svg` - the website
- `prices.json` - the price feed the browser extension downloads
- `scripts/data.mjs` - registrar list and hand-checked baseline prices (edit this to change prices, promo codes or affiliate links)
- `scripts/update-prices.mjs` - rebuilds `prices.json`, replacing baseline numbers with live ones where a registrar has an open price API
- `.github/workflows/prices.yml` - runs the script every 6 hours
