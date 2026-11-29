# SkinKit — Your Skin, Sorted

A skincare routine companion that lives entirely in your browser. No account, no backend, nothing uploaded anywhere.

**Live:** https://abhiramunni.github.io/skinkit/

## What it does

- **Skin-type quiz** — 6 questions (shine by noon, tightness after washing, breakouts, redness, how products feel, winter behaviour) with deterministic scoring into Oily / Dry / Combination / Sensitive / Normal, plus a plain-words starter routine for your type. The result is saved on your device.
- **AM / PM routine tracker** — morning steps (cleanser → toner → vitamin C → moisturiser → SPF 50) and night steps (cleanser → treatment → moisturiser), each checkable, with a today's-progress ring, a streak counter, "mark all done", reset, and add/remove/rename of steps. Finishing both halves counts as one streak day.
- **Product shelf** — 8 realistic Indian-market products with indicative prices, opened date and PAO (period after opening) months. Each card shows an expiry countdown with "good for now / expiring soon / expired" states and a "use first" badge on the bottle that runs out soonest. Add your own products, mark finished, delete.
- **Ingredient decoder** — 18 ingredients (niacinamide, hyaluronic acid, retinol, vitamin C, salicylic acid, glycolic acid, ceramides, azelaic acid, benzoyl peroxide, SPF, squalane, peptides, kojic acid, tea tree, urea, panthenol, AHA, BHA). Search or tap a chip: what it does in plain words, who it is for, what never to mix it with, and a "start slow" note where relevant.
- **Skin diary** — daily check-in (great / okay / rough, breakout count, short note), a 7-day strip, a log streak, and a pattern line computed from your own log ("2 rough days this week — all after late nights"), honestly labelled as a note, not a diagnosis.
- **"How much to use" guide** — pea-size, coin-size, two-finger-lengths and more, with a small visual scale for each product type.
- **6 plain-language guides** — patch test in 3 steps; purging vs breaking out; the sunscreen reapply rule; the order actives go on; when to see a dermatologist (red-flag list); building a routine on a budget.
- **Settings** — copy a plain-text summary, remove the sample data, replay the 3-step tour, two-tap erase-all.
- **3-step onboarding coach** and a 4-second cinematic intro with tap-to-skip (quick version on return visits).

## How the quiz scores

Each answer adds points to one or more skin types. The type with the most points wins; ties go to the first type in the order Oily → Dry → Combination → Sensitive → Normal. Example paths (verified in `qa-test.js`): all-oily answers score Oily 11, Normal 1; all-combination answers score Combination 11, Sensitive 1.

## Seeded data (hand-verified, 29 Nov 2026)

- Products and expiry maths: Cetaphil cleanser opened 5 Oct 2026, PAO 12 → 310 days left; Minimalist Vitamin C 10% opened 2 Nov 2026, PAO 6 → 154 days; The Derma Co salicylic acid opened 14 Sep 2026, PAO 6 → 105 days; Neutrogena UltraSheer SPF 50 opened 20 Aug 2026, PAO 12 → 264 days; CeraVe cream opened 15 Nov 2026, PAO 12 → 351 days; Nivea Soft opened 1 Jun 2026, PAO 12 → 184 days; Plum Green Tea toner opened 5 Jun 2026, PAO 6 → 6 days left (expiring soon, use first); Dot & Key sunscreen opened 10 May 2026, PAO 6 → expired 19 days ago.
- Diary: 23–29 Nov 2026 seeded — 2 rough days (26 and 27 Nov, both after late nights), 8 breakouts in the week.
- Routine streak seeded at 3 days (26–28 Nov fully done).

Prices are indicative, for Indian online stores in late 2026 — check before buying.

## Honest notes

- This app shares general skincare information, not medical advice. A quiz is a starting point, not a diagnosis. If your skin is painful, blistered or infected, see a dermatologist.
- Sunscreen, moisturiser and cleanser are the whole starter routine; everything else is an extra.
- All data is stored in `localStorage` under the key `skinkit-v1`. Clearing browser data erases it.

## Files

- `index.html` — the app (publish version; photos are the two `.webp` files at the repo root)
- `skinkit-hero.webp`, `skinkit-flatlay.webp` — AI-generated warm-editorial photos
- `qa-test.js` — headless jsdom QA (120 assertions; run with `NODE_PATH=<path to jsdom> node qa-test.js`)

## Tech

Single self-contained HTML file. Fraunces + Inter. Warm editorial palette (ivory paper, espresso ink, bronze/amber/terracotta). No build step, no dependencies at runtime.
