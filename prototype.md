# Prototype Plan: Google Pay, Places You've Paid At

What is built and what is left. The product brief is in `design.md`. The look and behaviour are in `docs/ui/DESIGN.md`.

**Last updated:** 23 December 2026

## Links
- **Live site:** https://prernamaisnamfornid.github.io/map-in-app-gpay/
- **Code:** https://github.com/prernamaisnamforNID/map-in-app-gpay (branch: `master`)

## Progress
| Step | Status |
|---|---|
| 1. Project setup | Done |
| 2. Dummy data: 7 neighbourhoods, 25 shops, 80 payments | Done |
| 3. Screen layout: search bar, filters, list, badge | Done |
| 4. Map with area rings and shop pins | Done |
| 5. Link between the map and the list | Done |
| 6. Search by receiver name | Done |
| 7. Publishing to GitHub Pages | Done |
| 8a. Date filter | Designed in Figma, ready to build |
| 8b. Status, Payment method and Amount filters | Not designed yet |
| 9. Custom map style in Maputnik | Not started: uses the standard Positron style |
| 10. Testing on an Android phone | To do |

## Next steps

### Filters
- Build the Date filter first. The details are in `docs/ui/DESIGN.md`.
- Filters must change both the list and the map.
- The Status, Payment method and Amount pop-ups are not designed yet. Ask first.

### Custom map style
- Open the Positron style in Maputnik.
- Make parks, lakes, metro stations and main roads stand out. Hide other shops.
- Export it to `public/map-style.json` and use it in `MapView.tsx`.

### Testing
- Pinch to zoom, and check that rings change to pins.
- Tap rings, pins and payments.
- Search for a receiver.
- Check that the shops in a neighbourhood add up to its ring.

## File structure
```
map-in-app-gpay/
├── .github/workflows/deploy.yml   publishes to GitHub Pages
├── docs/ui/DESIGN.md              look and behaviour
├── public/                        map-style.json will go here
├── src/
│   ├── components/                AreaRing, CategoryIcon, ConceptBadge, FilterChips,
│   │                              MapView, PaymentRow, PaymentSheet, SearchBar, ShopPin
│   ├── data/                      shops.json, payments.json
│   ├── styles/                    theme.css, app.css
│   ├── utils/                     totals.ts, filters.ts
│   ├── types.ts
│   ├── App.tsx
│   └── main.tsx
├── claude.md                      rules for Claude Code
├── design.md                      product brief
├── prototype.md                   this plan
└── vite.config.ts                 base must stay '/map-in-app-gpay/'
```

## Technical notes
- Totals are calculated in `totals.ts`, never typed into the data.
- The zoom level where rings become pins is one number in `MapView.tsx`: `RING_TO_PIN_ZOOM`.
- MapLibre's automatic clustering is not used.

## Publishing
- Commit and push to `master`. GitHub Actions builds and publishes the site.
- In GitHub, Settings > Pages > Source must stay on **GitHub Actions**.
- If an old version shows, add `?v=2` to the link, or a higher number.

## Working with Claude Code
- Give it one step at a time, and ask for a plan before it changes files.
- It must not make design decisions or add features without asking.
- Check the result, then commit before the next step.
