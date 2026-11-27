# Black Friday Deal Finder

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01&ref=81228bnq)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/zws0a929/black-friday-deal-finder-01-v2/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01&ref=81228bnq)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/zws0a929/black-friday-deal-finder-01-v2/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01&ref=81228bnq)

A static Black Friday / Cyber Monday 2026 deal finder for shoppers: 24 real
deals, each checked by hand at its store on Nov 27, 2026, with the sale price,
the usual price, the discount, a link to the product at that store, when the
price was checked, where it was read, and an honest read on whether it is
really a deal.

## What it does

- **Best deals first** — the list opens sorted by discount, with a count of
  deals and the average discount up top.
- **Search that works** — type a product, store, or category ("AirPods", "TV",
  "Dyson") and the list narrows live.
- **Filters that work** — filter by category (Audio, TV, Laptops, Smart Home,
  Home & Kitchen, Tablets & Wearables, Gaming), by store (Amazon, Best Buy,
  Dell, Target, Walmart), and by minimum discount (25%+, 40%+, 50%+).
- **Sort** — by discount, by biggest dollar savings, or by price low-to-high
  and high-to-low. Filters are shareable: a link like
  `?category=TV&discount=50` opens the same filtered view.
- **Every card is honest** — a "New low", "Strong price", or "Routine deal"
  signal with one line of evidence, e.g. "lowest-ever price, $100 off".
- **Phone layout** — the grid collapses to one column and the controls stack
  on small screens.
- **Fully offline** — static files only, no build step, no network requests:
  every script, stylesheet, and word is a file under `app/`. The only links
  that leave the site are the store links on each card.

## How the deals were checked

On Nov 27, 2026 (UTC), each price was read from the store named on the card
or from a deals source that names that store: CNN Underscored, Slickdeals,
MacRumors, 9to5Toys, TechSpot, Product Bible, TopSave, and the stores' own
Black Friday releases. A deal was only listed when the source showed both a
sale price and a usual price, and the discount on the card is computed from
those two prices. Prices move fast during Black Friday week — the store page
linked on each card is the final word.

## Run it

```sh
python3 -m http.server 8000 --directory app
```

Then open http://localhost:8000/ in a desktop browser or on a phone.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `app/` and `screenshots/`
to the output directory and writes `dossier.json` with the vendored
`vendor/makefun-frontend.ts` library.

## Files

- `app/index.html` — page shell, header, stats, and filter controls
- `app/deals.js` — the 24 checked deals and their sources
- `app/filters.js` — the filter and sort rules
- `app/format.js` — price, discount, and check-time formatting
- `app/app.js` — renders the cards and wires up the controls
- `app/style.css` — the whole look, responsive down to a phone
- `main.ts` — copies the site and writes the dossier
- `screenshots/` — renders of the site in a desktop and a phone browser
