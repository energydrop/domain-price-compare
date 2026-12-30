// Baseline prices, read from each registrar's own pricing or search page on the
// date below. The update script replaces a registrar's numbers with live ones
// when it can reach that registrar's price API.
//   first   - first-year price anyone gets, with no code
//   renew   - price of each later year
//   promo   - optional lower first-year price that needs a code or is for new customers
//   prepaid - optional total when paying for that many years up front
// Site version. Raise it, with BUILD in tool.js, whenever the pages change.
export const BUILD = 16;
export const CHECKED = '2026-12-29';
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
  }
];

// Other extensions. Each row needs a registrar that is also in REGISTRARS above
// (its link, Trustpilot score and so on come from there). A registrar is listed for an
// extension only when its price was read from its own site.
export const TLDS = {
 "net": [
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
   "renew": 79.99,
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
  {
   "name": "Spaceship",
   "first": 3.11,
   "renew": 21.74,
   "note": "sale price"
  },
  {
   "name": "Dynadot",
   "first": 3.5,
   "renew": 25.36,
   "note": "sale price"
  },
  {
   "name": "Name.com",
   "first": 5.99,
   "renew": 39.99,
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
