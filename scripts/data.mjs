// Baseline prices, read from each registrar's own pricing or search page on the
// date below. The update script replaces a registrar's numbers with live ones
// when it can reach that registrar's price API.
//   first   - first-year price anyone gets, with no code
//   renew   - price of each later year
//   promo   - optional lower first-year price that needs a code or is for new customers
//   prepaid - optional total when paying for that many years up front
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
    "affiliate": "",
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
