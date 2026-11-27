[![black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/Tianchen0012/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/Tianchen0012/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

# Deal Lantern — a real Black Friday deal finder

**Deal Lantern** is a static deal-finder site for Black Friday and Cyber Monday
shoppers: 46 real deals across 9 stores (Amazon, Target, Walmart, Best Buy,
Costco, Macy's, Newegg, Home Depot, eBay) and 9 categories, each with its
product, store, a link to the product at that store, sale price, usual price,
discount, and when its price was checked.

Every deal was found and checked on Friday 27 November 2026 — no price, store
or link was invented. Each card carries an honest signal: **new low**,
**strong price**, or **routine sale**, with the evidence behind it. Where the
same product is cheaper at another store, the card says so, and the detail
view shows a cross-store comparison table.

## How to use

Open `app/index.html` in desktop Chrome or on a phone (or serve `app/` with
any static server). No network, no build step, no libraries — plain HTML, CSS
and vanilla JS. Search and filters by category, store, discount and signal
all work; click a deal for its detail view and store links.

Prices are Black Friday-day prices and will move — the site says when each
one was checked.

## Files

- `app/index.html` — the page
- `app/data.js` — the 46 checked deals (product, store, link, prices, check time, signal)
- `app/filters.js` — filter / sort / stats (pure functions)
- `app/render.js` — cards, stats, detail view
- `app/main.js` — wiring, hash + query-param routing
- `app/style.css` — original dark-navy / amber design
- `screenshots/` — 4 real renders of the site (board, TVs filter, detail, phone)
- `main.ts` — hands the site in: copies `app/` + `screenshots/` to `/output` and writes `dossier.json`
- `serve.ts` — tiny static server for local use (`node serve.ts`)

All design, text and names are original.
