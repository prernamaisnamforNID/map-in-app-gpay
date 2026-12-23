# Prototype Plan: Google Pay, Places You've Paid At


Items marked **[Decide]** are still open. Items marked **[Suggested]** are not confirmed yet.

## Context
This is a student concept project for a cartography course. Google Pay lists past payments by date but doesn't show where they were made. The goal is a working prototype with dummy data that adds a map to the transaction history and follows the existing Google Pay and Google Maps UI. A small "Concept Prototype, not affiliated with Google" badge keeps it from being mistaken for the real app.

**Deliverable:** a mobile-first web app, hosted free on GitHub Pages from the existing `map-in-app-gpay` repository, built with Claude Code in VS Code.

## Tech Stack
- **Vite + React + TypeScript** — app structure and build
- **MapLibre GL JS** — open-source map
- **OpenFreeMap "Positron"** — light base map, with no API key
- **Maputnik** — edits the map style
- **Plain CSS** — Google-like theme using CSS variables
- **Local JSON files** — made-up shops and payments
- **GitHub Actions → GitHub Pages** — publishes on every push to `main`

## File Structure
```
map-in-app-gpay/
├── .github/workflows/
│   └── deploy.yml            publishes to GitHub Pages
├── public/
│   └── map-style.json        style exported from Maputnik
├── src/
│   ├── components/
│   │   ├── MapView.tsx       the map and zoom behaviour
│   │   ├── AreaRing.tsx      neighbourhood total
│   │   ├── ShopPin.tsx       single shop
│   │   ├── SearchBar.tsx
│   │   ├── FilterChips.tsx
│   │   ├── PaymentSheet.tsx  expandable list
│   │   ├── PaymentRow.tsx
│   │   ├── CategoryIcon.tsx
│   │   └── ConceptBadge.tsx
│   ├── data/
│   │   ├── shops.json
│   │   └── payments.json
│   ├── styles/
│   │   ├── theme.css         colours, spacing, fonts
│   │   └── app.css           layout
│   ├── utils/
│   │   ├── totals.ts         adds up areas and shops
│   │   └── filters.ts        search and filters
│   ├── types.ts              shape of a shop and a payment
│   ├── App.tsx
│   └── main.tsx
├── CLAUDE.md                 [Suggested] rules for Claude Code
├── design.md                 design decisions
├── prototype.md              this plan
├── index.html
├── package.json
└── vite.config.ts
```

## Steps

### 1. Set up the project
- Install Node.js (LTS), then open the repo folder in VS Code.
- Run `npm create vite@latest . -- --template react-ts`. The folder isn't empty, so choose **"Ignore files and continue"**. Don't choose the option that removes existing files.
- Run `npm install`, then `npm install maplibre-gl`.
- Clear the starter code and create the folders above.
- Set `base: '/map-in-app-gpay/'` in `vite.config.ts`. It must match the repo name on GitHub exactly.

### 2. Create the dummy data
- `shops.json`: id, receiver name, category, neighbourhood, latitude, longitude.
- `payments.json`: id, shop id, date, amount, status, payment method.
- Place made-up shops at real Bengaluru coordinates.
- **[Decide]** Categories, neighbourhoods, and the number of shops.

### 3. Build the theme
- Set Google-like colours, spacing and rounded shapes as variables in `theme.css`.
- Add the category icons and the concept badge. Don't use the Google logo.

### 4. Build the mobile layout
- Search bar and filters on top, map in the middle, expandable list at the bottom.
- List rows show the receiver's name and date, as in Google Pay.
- **[Decide]** What a laptop screen shows.

### 5. Add the map
- Centre it on Bengaluru and turn on pinch to zoom.
- Style it in Maputnik: parks, lakes, metro stations and main roads stand out, and other shops are hidden.
- Export the result to `public/map-style.json`.

### 6. Build Feature 1: area totals to shops
- Zoomed out: one ring per neighbourhood, sized by total, with coloured category segments.
- Zoomed in: one pin per shop, with its category icon and total.
- **[Decide]** The zoom level where rings become pins.
- **[Decide]** How crowded pins stay apart.
- **[Decide]** Where area and shop names appear.

### 7. Connect the map and list
- Tapping a pin highlights that shop's payments.
- Search and filters work as in Google Pay.
- **[Decide]** What happens when someone taps a payment in the list.
- **[Decide]** Whether filters also change the totals on the map.

### 8. Polish
- Loading and "no results" states, smooth movement, and buttons large enough to tap.

### 9. Publish
- Commit and push to `main`.
- Add `.github/workflows/deploy.yml`.
- On GitHub, go to **Settings → Pages → Source → GitHub Actions**. This is only needed once.
- Open `https://<your-username>.github.io/map-in-app-gpay/`.

## Verification
- **On a laptop:** run `npm run dev` and check it in the browser's phone view.
- **Main flow:** open the map → see area totals → pinch in → see shop pins → tap a pin → its payments are highlighted.
- **Totals:** the shops in one neighbourhood add up to its ring.
- **After publishing:** repeat the flow at the live link on an Android phone. Blank pages usually mean the `base` name is wrong.

## Working with Claude Code [Suggested]
- Run it in the VS Code terminal, inside the repo folder.
- Give it one step at a time: *"Read design.md and prototype.md. Do only step 2. Show me the plan before changing any files."*
- Check the result in the browser, then commit before starting the next step, so you can always go back.
- Put the main rule in `CLAUDE.md`: *"Don't make design decisions or add features without asking me."*

## Before Starting
- Update `design.md` in the project folder to the latest version, so Claude Code follows the right rules.
- Check that the local repo is also on GitHub, because Pages needs it there.
