// Baseline prices, read from each registrar's own pricing or search page on the
// date below. The update script replaces a registrar's numbers with live ones
// when it can reach that registrar's price API.
//   first   - first-year price anyone gets, with no code
//   renew   - price of each later year
//   promo   - optional lower first-year price that needs a code or is for new customers
//   prepaid - optional total when paying for that many years up front
// Site version. Raise it, with BUILD in tool.js, whenever the pages change.
export const BUILD = 18;
export const CHECKED = '2026-12-30';
export const RATINGS_CHECKED = '2026-12-29';
export const REGISTRARS = [
  {
    "name": "IONOS",
    "first": 10.0,
    "renew": 20.0,
    "code": "",
    "note": "",
    "url": "https://www.ionos.com/",
    "deep": false,
    "trustpilot": 4.6,
    "reviews": "46K",
    "affiliate": "",
    "tp": "https://www.trustpilot.com/review/www.ionos.com",
    "promo": {
      "price": 1.0,
      "code": "",
      "who": "new customers"
    }
  },
  {
    "name": "Spaceship",
    "first": 9.48,
    "renew": 10.68,
    "code": "",
    "note": "",
    "url": "https://www.spaceship.com/domain-search/?query=",
    "deep": true,
    "trustpilot": 4.3,
    "reviews": "4.5K",
    "affiliate": "",
    "tp": "https://www.trustpilot.com/review/spaceship.com",
    "promo": {
      "price": 3.8,
      "code": "COM67",
      "who": ""
    }
  },
  {
    "name": "Namecheap",
    "first": 12.08,
    "renew": 19.98,
    "code": "",
    "note": "sale price",
    "url": "https://www.namecheap.com/domains/registration/results/?domain=",
    "deep": true,
    "trustpilot": 4.2,
    "reviews": "23K",
    "affiliate": "",
    "tp": "https://www.trustpilot.com/review/www.namecheap.com",
    "promo": {
      "price": 6.48,
      "code": "NEWCOM648",
      "who": "new customers"
    },
    "prepaid": {
      "2": 28.06,
      "3": 44.04,
      "5": 76.0
    }
  },
  {
    "name": "Hostinger",
    "first": 9.99,
    "renew": 19.99,
    "code": "",
    "note": "sale price",
    "url": "https://www.hostinger.com/",
    "deep": false,
    "trustpilot": 4.6,
    "reviews": "75K",
    "affiliate": "",
    "tp": "https://www.trustpilot.com/review/www.hostinger.com",
    "prepaid": {
      "2": 22.98,
      "3": 39.99,
      "5": 79.97,
      "10": 179.92
    }
  },
  {
    "name": "DreamHost",
    "first": 10.99,
    "renew": 21.99,
    "code": "",
    "note": "sale price",
    "url": "https://www.dreamhost.com/",
    "deep": false,
    "trustpilot": 4.5,
    "reviews": "8.4K",
    "affiliate": "",
    "tp": "https://www.trustpilot.com/review/www.dreamhost.com"
  },
  {
    "name": "Dynadot",
    "first": 11.62,
    "renew": 11.62,
    "code": "",
    "note": "",
    "url": "https://www.dynadot.com/domain/search?domain=",
    "deep": true,
    "trustpilot": 4.5,
    "reviews": "5.6K",
    "affiliate": "",
    "tp": "https://www.trustpilot.com/review/www.dynadot.com"
  },
  {
    "name": "Porkbun",
    "first": 11.81,
    "renew": 11.81,
    "code": "",
    "note": "",
    "url": "https://porkbun.com/checkout/search?q=",
    "deep": true,
    "trustpilot": 4.9,
    "reviews": "31K",
    "affiliate": "",
    "tp": "https://www.trustpilot.com/review/porkbun.com"
  },
  {
    "name": "Name.com",
    "first": 13.99,
    "renew": 21.99,
    "code": "",
    "note": "sale price",
    "url": "https://www.name.com/domain/search/",
    "deep": true,
    "trustpilot": 4.2,
    "reviews": "6.6K",
    "affiliate": "",
    "tp": "https://www.trustpilot.com/review/name.com"
  },
  {
    "name": "NameSilo",
    "first": 19.99,
    "renew": 19.99,
    "code": "",
    "note": "",
    "url": "https://www.namesilo.com/domain/search-domains?query=",
    "deep": true,
    "trustpilot": 4.7,
    "reviews": "3.1K",
    "affiliate": "https://www.namesilo.com/domain/search-domains?query={domain}&rid=0b85b76cg",
    "tp": "https://www.trustpilot.com/review/www.namesilo.com"
  },
  {
    "name": "GoDaddy",
    "first": 22.99,
    "renew": 22.99,
    "code": "",
    "note": "",
    "url": "https://www.godaddy.com/domainsearch/find?domainToCheck=",
    "deep": true,
    "trustpilot": 4.4,
    "reviews": "147K",
    "affiliate": "",
    "tp": "https://www.trustpilot.com/review/www.godaddy.com",
    "prepaid": {
      "3": 45.99
    }
  },
  {
    "name": "Regery", "first": 11.89, "renew": 11.99, "code": "", "note": "", "url": "https://regery.com/", "deep": false,
    "trustpilot": 4.5, "reviews": "251", "affiliate": "", "tp": "https://www.trustpilot.com/review/regery.com"
  },
  {
    "name": "Gandi", "first": 11.71, "renew": 38.38, "code": "", "note": "", "url": "https://www.gandi.net/", "deep": false,
    "trustpilot": 4.6, "reviews": "4.1K", "affiliate": "", "tp": "https://www.trustpilot.com/review/www.gandi.net"
  },
  {
    "name": "Netim", "first": 19.0, "renew": 19.0, "code": "", "note": "", "url": "https://www.netim.com/", "deep": false,
    "trustpilot": 4.6, "reviews": "2.8K", "affiliate": "", "tp": "https://www.trustpilot.com/review/www.netim.com"
  },
  {
    "name": "Bluehost", "first": 12.99, "renew": 27.48, "code": "", "note": "privacy costs extra", "url": "https://www.bluehost.com/domains", "deep": false,
    "trustpilot": 4.4, "reviews": "33K", "affiliate": "", "tp": "https://www.trustpilot.com/review/www.bluehost.com"
  }
];

// Other extensions. Each row needs a registrar that is also in REGISTRARS above
// (its link, Trustpilot score and so on come from there). A registrar is listed for an
// extension only when its price was read from its own site.
export const TLDS = {
 "net": [
  {"name": "Regery", "first": 12.99, "renew": 12.99},
  {"name": "Gandi", "first": 12.99, "renew": 39.98, "note": "sale price"},
  {"name": "Netim", "first": 21.5, "renew": 21.5},
  {"name": "Bluehost", "first": 18.99, "renew": 23.88, "note": "privacy costs extra"},
  {
   "name": "Spaceship",
   "first": 11.2,
   "renew": 11.2
  },
  {
   "name": "Dynadot",
   "first": 12.52,
   "renew": 12.52
  },
  {
   "name": "Name.com",
   "first": 16.49,
   "renew": 23.99,
   "note": "sale price"
  },
  {
   "name": "NameSilo",
   "first": 15.95,
   "renew": 15.95
  },
  {
   "name": "Namecheap",
   "first": 12.48,
   "renew": 18.58,
   "note": "sale price",
   "prepaid": {
    "2": 27.46,
    "3": 42.44,
    "5": 72.4
   }
  },
  {
   "name": "Hostinger",
   "first": 14.99,
   "renew": 17.99,
   "note": "sale price",
   "promo": {
    "price": 11.69,
    "code": "",
    "who": "new customers"
   },
   "prepaid": {
    "2": 29.98,
    "3": 47.97,
    "5": 86.95,
    "10": 176.9
   }
  },
  {
   "name": "IONOS",
   "first": 22.0,
   "renew": 22.0,
   "promo": {
    "price": 12.0,
    "code": "",
    "who": "new customers"
   }
  },
  {
   "name": "DreamHost",
   "first": 4.99,
   "renew": 19.99,
   "note": "sale price"
  },
  {
   "name": "GoDaddy",
   "first": 24.99,
   "renew": 24.99,
   "prepaid": {
    "3": 49.99
   }
  }
 ],
 "org": [
  {"name": "Regery", "first": 8.99, "renew": 12.69, "note": "sale price"},
  {"name": "Netim", "first": 10.5, "renew": 21.5, "note": "sale price"},
  {"name": "Bluehost", "first": 14.99, "renew": 22.68, "note": "privacy costs extra"},
  {
   "name": "Spaceship",
   "first": 6.65,
   "renew": 11.39,
   "note": "sale price"
  },
  {
   "name": "Dynadot",
   "first": 7.99,
   "renew": 11.64,
   "note": "sale price"
  },
  {
   "name": "Name.com",
   "first": 9.99,
   "renew": 19.99,
   "note": "sale price"
  },
  {
   "name": "NameSilo",
   "first": 10.79,
   "renew": 14.99,
   "note": "sale price"
  },
  {
   "name": "Namecheap",
   "first": 8.48,
   "renew": 18.98,
   "note": "sale price",
   "prepaid": {
    "2": 22.96,
    "3": 37.44,
    "5": 66.4
   }
  },
  {
   "name": "Hostinger",
   "first": 8.99,
   "renew": 17.99,
   "note": "sale price",
   "promo": {
    "price": 7.99,
    "code": "",
    "who": "new customers"
   },
   "prepaid": {
    "2": 26.98,
    "3": 44.97,
    "5": 80.95,
    "10": 170.9
   }
  },
  {
   "name": "IONOS",
   "first": 7.0,
   "renew": 20.0,
   "note": "sale price",
   "promo": {
    "price": 1.0,
    "code": "",
    "who": "new customers"
   }
  },
  {
   "name": "DreamHost",
   "first": 13.99,
   "renew": 21.99,
   "note": "sale price"
  },
  {
   "name": "GoDaddy",
   "first": 9.99,
   "renew": 23.99,
   "note": "sale price"
  }
 ],
 "co": [
  {"name": "Regery", "first": 16.99, "renew": 32.99, "note": "sale price"},
  {"name": "Gandi", "first": 15.99, "renew": 71.98, "note": "sale price"},
  {"name": "Netim", "first": 26.5, "renew": 48, "note": "sale price"},
  {"name": "Bluehost", "first": 29.99, "renew": 45.48, "note": "privacy costs extra"},
  {
   "name": "Spaceship",
   "first": 15.53,
   "renew": 31.05,
   "note": "sale price"
  },
  {
   "name": "Dynadot",
   "first": 15.5,
   "renew": 31.2,
   "note": "sale price"
  },
  {
   "name": "Name.com",
   "first": 29.99,
   "renew": 44.99,
   "note": "sale price"
  },
  {
   "name": "NameSilo",
   "first": 19.49,
   "renew": 38.99,
   "note": "sale price"
  },
  {
   "name": "Namecheap",
   "first": 19.98,
   "renew": 45.48,
   "note": "sale price",
   "prepaid": {
    "2": 58.46,
    "3": 96.94,
    "5": 173.9
   }
  },
  {
   "name": "IONOS",
   "first": 36.0,
   "renew": 48.0,
   "note": "sale price"
  },
  {
   "name": "DreamHost",
   "first": 34.99,
   "renew": 34.99
  },
  {
   "name": "GoDaddy",
   "first": 59.99,
   "renew": 59.99,
   "prepaid": {
    "3": 119.99
   }
  }
 ],
 "io": [
  {"name": "IONOS", "first": 102, "renew": 102, "promo": {"price": 56, "code": "", "who": "new customers"}},
  {"name": "Regery", "first": 28.99, "renew": 52.99, "note": "sale price"},
  {"name": "Netim", "first": 71.5, "renew": 71.5},
  {"name": "Bluehost", "first": 50.99, "renew": 83.88, "note": "privacy costs extra"},
  {
   "name": "Spaceship",
   "first": 31.98,
   "renew": 51.75,
   "note": "sale price"
  },
  {
   "name": "Dynadot",
   "first": 28.89,
   "renew": 53.5,
   "note": "sale price"
  },
  {
   "name": "Name.com",
   "first": 53.99,
   "renew": 85.99,
   "note": "sale price"
  },
  {
   "name": "NameSilo",
   "first": 37.49,
   "renew": 69.99,
   "note": "sale price"
  },
  {
   "name": "Namecheap",
   "first": 29.98,
   "renew": 75.98,
   "note": "sale price",
   "prepaid": {
    "2": 95.96,
    "3": 161.94,
    "5": 293.9
   }
  },
  {
   "name": "Hostinger",
   "first": 31.99,
   "renew": 74.99,
   "note": "sale price",
   "promo": {
    "price": 26.99,
    "code": "",
    "who": "new customers"
   },
   "prepaid": {
    "2": 106.98,
    "3": 181.97,
    "5": 331.95,
    "10": 706.9
   }
  },
  {
   "name": "DreamHost",
   "first": 34.99,
   "renew": 59.99,
   "note": "sale price"
  },
  {
   "name": "GoDaddy",
   "first": 89.99,
   "renew": 89.99,
   "prepaid": {
    "3": 219.99
   }
  }
 ],
 "xyz": [
  {"name": "Regery", "first": 2.99, "renew": 15.69, "note": "sale price"},
  {"name": "Bluehost", "first": 14.99, "renew": 23.88, "note": "privacy costs extra"},
  {
   "name": "Spaceship",
   "first": 1.86,
   "renew": 13.77,
   "note": "sale price"
  },
  {
   "name": "Dynadot",
   "first": 2.04,
   "renew": 14.45,
   "note": "sale price"
  },
  {
   "name": "Name.com",
   "first": 1.99,
   "renew": 20.99,
   "note": "sale price"
  },
  {
   "name": "NameSilo",
   "first": 2.79,
   "renew": 17.29,
   "note": "sale price"
  },
  {
   "name": "Namecheap",
   "first": 2.0,
   "renew": 21.48,
   "note": "sale price",
   "prepaid": {
    "2": 9.98,
    "3": 31.46,
    "5": 74.42
   }
  },
  {
   "name": "Hostinger",
   "first": 1.99,
   "renew": 19.99,
   "note": "sale price",
   "promo": {
    "price": 1.29,
    "code": "",
    "who": "new customers"
   },
   "prepaid": {
    "2": 21.98,
    "3": 41.97,
    "5": 81.95,
    "10": 181.9
   }
  },
  {
   "name": "IONOS",
   "first": 12,
   "renew": 15,
   "note": "sale price",
   "promo": {
    "price": 0.75,
    "code": "",
    "who": "new customers"
   }
  },
  {
   "name": "DreamHost",
   "first": 14.99,
   "renew": 14.99
  },
  {
   "name": "GoDaddy",
   "first": 1.49,
   "renew": 25.99,
   "note": "sale price"
  }
 ],
 "dev": [
  {"name": "Regery", "first": 9.99, "renew": 13.69, "note": "sale price"},
  {"name": "Gandi", "first": 9.99, "renew": 39.98, "note": "sale price"},
  {
   "name": "Spaceship",
   "first": 8.28,
   "renew": 12.42,
   "note": "sale price"
  },
  {
   "name": "Dynadot",
   "first": 8.0,
   "renew": 12.5,
   "note": "sale price"
  },
  {
   "name": "Name.com",
   "first": 14.99,
   "renew": 22.99,
   "note": "sale price"
  },
  {
   "name": "NameSilo",
   "first": 10.99,
   "renew": 14.99,
   "note": "sale price"
  },
  {
   "name": "Namecheap",
   "first": 10.98,
   "renew": 20.98,
   "note": "sale price",
   "prepaid": {
    "2": 26.96,
    "3": 42.94,
    "5": 74.9
   }
  },
  {
   "name": "Hostinger",
   "first": 9.99,
   "renew": 18.99,
   "note": "sale price",
   "promo": {
    "price": 7.99,
    "code": "",
    "who": "new customers"
   },
   "prepaid": {
    "5": 85.95,
    "10": 180.9
   }
  },
  {
   "name": "IONOS",
   "first": 12.5,
   "renew": 25,
   "note": "sale price"
  },
  {
   "name": "DreamHost",
   "first": 13.99,
   "renew": 15.99,
   "note": "sale price"
  },
  {
   "name": "GoDaddy",
   "first": 15.99,
   "renew": 23.99,
   "note": "sale price"
  }
 ],
 "app": [
  {"name": "Regery", "first": 9.99, "renew": 15.69, "note": "sale price"},
  {"name": "Gandi", "first": 9.99, "renew": 47.98, "note": "sale price"},
  {"name": "DreamHost", "first": 13.99, "renew": 15.99, "note": "sale price"},
  {
   "name": "Spaceship",
   "first": 8.28,
   "renew": 14.49,
   "note": "sale price"
  },
  {
   "name": "Dynadot",
   "first": 8.0,
   "renew": 14.5,
   "note": "sale price"
  },
  {
   "name": "Name.com",
   "first": 14.99,
   "renew": 26.99,
   "note": "sale price"
  },
  {
   "name": "NameSilo",
   "first": 10.99,
   "renew": 16.99,
   "note": "sale price"
  },
  {
   "name": "Namecheap",
   "first": 10.98,
   "renew": 22.98,
   "note": "sale price",
   "prepaid": {
    "2": 28.96,
    "3": 46.94,
    "5": 82.9
   }
  },
  {
   "name": "IONOS",
   "first": 12,
   "renew": 25,
   "note": "sale price"
  },
  {
   "name": "GoDaddy",
   "first": 15.99,
   "renew": 27.99,
   "note": "sale price"
  }
 ],
 "info": [
  {"name": "Regery", "first": 3.99, "renew": 22.99, "note": "sale price"},
  {"name": "Netim", "first": 38, "renew": 38},
  {"name": "Bluehost", "first": 21.99, "renew": 27.48, "note": "privacy costs extra"},
  {
   "name": "Spaceship",
   "first": 3.11,
   "renew": 21.74,
   "note": "sale price"
  },
  {
   "name": "Dynadot",
   "first": 3.5,
   "renew": 22.69,
   "note": "sale price"
  },
  {
   "name": "Name.com",
   "first": 5.99,
   "renew": 42.99,
   "note": "sale price"
  },
  {
   "name": "NameSilo",
   "first": 5.25,
   "renew": 29.49,
   "note": "sale price"
  },
  {
   "name": "Namecheap",
   "first": 3.98,
   "renew": 35.98,
   "note": "sale price",
   "prepaid": {
    "2": 32.96,
    "3": 61.94,
    "5": 119.9
   }
  },
  {
   "name": "IONOS",
   "first": 43,
   "renew": 43,
   "promo": {
    "price": 24,
    "code": "",
    "who": "new customers"
   }
  },
  {
   "name": "DreamHost",
   "first": 21.99,
   "renew": 21.99
  },
  {
   "name": "GoDaddy",
   "first": 5.99,
   "renew": 41.99,
   "note": "sale price"
  }
 ],
 "me": [
  {"name": "Regery", "first": 9.99, "renew": 19.99, "note": "sale price"},
  {"name": "Gandi", "first": 7.99, "renew": 55.98, "note": "sale price"},
  {"name": "Bluehost", "first": 17.99, "renew": 21.48, "note": "privacy costs extra"},
  {
   "name": "Spaceship",
   "first": 8.7,
   "renew": 15.53,
   "note": "sale price"
  },
  {
   "name": "Dynadot",
   "first": 8.93,
   "renew": 16.37,
   "note": "sale price"
  },
  {
   "name": "Name.com",
   "first": 13.99,
   "renew": 27.99,
   "note": "sale price"
  },
  {
   "name": "NameSilo",
   "first": 9.99,
   "renew": 19.99,
   "note": "sale price"
  },
  {
   "name": "Namecheap",
   "first": 10.98,
   "renew": 23.98,
   "note": "sale price",
   "prepaid": {
    "2": 30.96,
    "3": 50.94,
    "5": 90.9
   }
  },
  {
   "name": "Hostinger",
   "first": 7.99,
   "renew": 19.99,
   "note": "sale price",
   "promo": {
    "price": 6.79,
    "code": "",
    "who": "new customers"
   },
   "prepaid": {
    "2": 27.98,
    "3": 47.97,
    "5": 87.95,
    "10": 187.9
   }
  },
  {
   "name": "IONOS",
   "first": 5,
   "renew": 25,
   "note": "sale price",
   "promo": {
    "price": 1,
    "code": "",
    "who": "new customers"
   }
  },
  {
   "name": "DreamHost",
   "first": 2.99,
   "renew": 32.95,
   "note": "sale price"
  }
 ]
};

// Extensions the registry only sells in blocks of years (.ai: two at a time, for both
// registration and renewal). "first" is the price of the first block, "renew" the price of
// each later block, and "prepaid" keys are total years. These live apart from TLDS so that
// older copies of the browser extension, which assume one-year prices, never show them.
// Left out: IONOS (price of the second year not stated) and DreamHost (renewal not stated).
export const BLOCKS = {
 "ai": { "years": 2, "checked": "2026-12-30", "rows": [
  { "name": "Spaceship", "first": 159.96, "renew": 159.96 },
  { "name": "Dynadot", "first": 171.20, "renew": 171.20 },
  { "name": "Namecheap", "first": 179.96, "renew": 229.96, "prepaid": { "4": 359.92 } },
  { "name": "Hostinger", "first": 199.98, "renew": 219.98, "note": "sale price", "promo": { "price": 159.99, "code": "", "who": "new customers" }, "prepaid": { "10": 969.91 } },
  { "name": "NameSilo", "first": 199.98, "renew": 199.98 },
  { "name": "Regery", "first": 169.98, "renew": 169.98 },
  { "name": "Bluehost", "first": 199.98, "renew": 279.98, "note": "privacy costs extra" },
  { "name": "Name.com", "first": 199.98, "renew": 199.98 },
  { "name": "GoDaddy", "first": 209.98, "renew": 319.98, "note": "sale price" }
 ] }
};

// Where to ask whether a name is registered (RDAP). The update script refreshes
// these from the IANA list; these are the fallbacks.
export const RDAP = {
 "com": "https://rdap.verisign.com/com/v1/",
 "net": "https://rdap.verisign.com/net/v1/",
 "org": "https://rdap.publicinterestregistry.org/rdap/",
 "io": "https://rdap.identitydigital.services/rdap/"
};

// ICANN's yearly fee. These registrars list prices without it and add it at checkout, so
// the update script adds it to every price they charge for a generic extension. Country
// extensions (.co, .io, .me, .ai) carry no such fee. The other registrars include it.
export const FEE = 0.20;
export const FEE_TLDS = ['com', 'net', 'org', 'xyz', 'dev', 'app', 'info'];
export const FEE_ADDED = ['Spaceship', 'Namecheap', 'Name.com', 'GoDaddy', 'Hostinger', 'Bluehost'];

// Price to move a name in, as listed by each registrar (read 2026-12-30). A transfer adds
// one year (two for .ai). Left out where a registrar states no price. Porkbun comes from its API.
export const TRANSFERS = {
  'Spaceship': { com: 10.18, net: 11.20, org: 11.09, co: 31.05, io: 51.75, xyz: 13.77, dev: 12.42, app: 14.49, info: 21.74, me: 15.53, ai: 159.96 },
  'Dynadot':   { com: 11.62, net: 12.52, org: 11.64, co: 31.20, io: 53.50, xyz: 14.45, dev: 11.99, app: 13.99, info: 22.69, me: 16.37, ai: 171.20 },
  'Namecheap': { com: 12.28, net: 12.98, org: 12.28, co: 38.48, io: 65.98, xyz: 17.58, dev: 15.98, app: 17.98, info: 26.98, me: 17.98 },
  'NameSilo':  { com: 11.50, net: 11.35, org: 11.99, co: 32.99, io: 53.49, xyz: 14.75, dev: 13.99, app: 15.99, info: 22.49, me: 18.99, ai: 245.00 },
  'Name.com':  { com: 21.99, net: 16.49, org: 19.99, co: 44.99, io: 79.99, xyz: 20.99, dev: 19.99, app: 22.99, info: 39.99, me: 26.99 },
  'IONOS':     { com: 9.50, net: 18.00, org: 17.00, co: 48.00, io: 82.00, xyz: 12.75, dev: 21.25, app: 21.25, info: 34.00, me: 21.25 },
  'DreamHost': { com: 10.99, net: 13.95, org: 15.99, co: 34.99, io: 59.99, xyz: 14.99, dev: 15.99, app: 15.99, info: 21.99, me: 32.95 },
  'Hostinger': { com: 9.99, org: 12.99, io: 54.99 },
  'Regery':    { com: 11.89, net: 12.99, org: 12.69, co: 32.99, io: 52.99, xyz: 15.69, dev: 13.69, app: 15.69, info: 22.99, me: 19.99, ai: 169.98 },
  'Gandi':     { com: 11.71, net: 15.74, co: 71.98, dev: 16.39, app: 19.73, me: 24.36 },
  'Netim':     { com: 13.50, net: 13.50, org: 14.00, co: 32.50, io: 52.50, info: 24.00 },
};
// Page to start a transfer, where its address is known.
export const MOVE_URLS = {
  'Hostinger': 'https://www.hostinger.com/transfer-domain',
  'IONOS': 'https://www.ionos.com/domains/domain-transfer',
  'DreamHost': 'https://www.dreamhost.com/domains/transfer-domains-to-dreamhost',
  'NameSilo': 'https://www.namesilo.com/domain/transfer-domains?rid=0b85b76cg',
};

// Settings the Chrome extension (0.6.1 and later) reads from prices.json, so these change
// without a new store version. Data only: no code may ever go in here.
//   features: { move: false } or { every: false } switches that part off if it breaks.
//   known:    [part of the company name in lower case, the name we list it under].
//   guides:   [page on our site, link text], shown under the prices from 0.7.0.
//   text:     replaces a sentence; keys are taken, other, foot, disclosure, site.
//   notice:   { text, link, path, below } shows a message; path is a page on our site and
//             below limits it to versions older than that one. null shows nothing.
export const APP = {
  features: { move: true, every: true },
  known: [['godaddy', 'GoDaddy'], ['namecheap', 'Namecheap'], ['spaceship', 'Spaceship'], ['dynadot', 'Dynadot'], ['porkbun', 'Porkbun'],
    ['name.com', 'Name.com'], ['namesilo', 'NameSilo'], ['hostinger', 'Hostinger'], ['dreamhost', 'DreamHost'], ['ionos', 'IONOS'], ['1&1', 'IONOS'],
    ['fastdomain', 'Bluehost'], ['bluehost', 'Bluehost'], ['gandi', 'Gandi'], ['netim', 'Netim'], ['regery', 'Regery']],
  guides: [
    ['/guides/domain-renewal-prices', 'Why renewals cost more'], ['/guides/hidden-domain-fees', 'Hidden fees'], ['/guides/how-to-transfer-a-domain', 'How to move a name'],
    ['/guides/domain-promo-codes', 'Promo codes'], ['/guides/whois-privacy', 'WHOIS privacy'], ['/guides/what-happens-when-a-domain-expires', 'When a name expires'],
    ['/guides/how-many-years-to-register', 'How many years to buy'], ['/guides/', 'All guides'],
  ],
  text: {},
  notice: null,
};
