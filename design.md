# Google Pay: Places You've Paid At

The product brief: what this is, why it exists, and what is in scope.
How it looks and behaves is in `docs/ui/DESIGN.md`. The build plan is in `prototype.md`.

**Last updated:** 23 December 2026

## Problem being solved
Google Pay shows past payments as a list by date, with no map. It is hard to remember where a payment was made. The map helps people recall the physical places they have paid at, both to find a forgotten payment and to look back.

**Origin:** After a Coorg trip, it was hard to match UPI payments to the shops visited.

**Audience:** Frequent UPI users who pay in person, such as students, working professionals and travellers.

## Feature 1: Zoom from area totals to shops
- Zoomed out, the map shows the total spent in each neighbourhood.
- Zoomed in, it shows one pin for each shop, with the total spent there.
- Payments are grouped by neighbourhood name, not by distance on screen.
- The shop totals in a neighbourhood add up to its ring.

More features will be added here as they are decided.

## What the app includes
- Payments to physical shops only, not peer-to-peer payments.
- Search and filters, as in Google Pay. They change both the list and the map.
- An expandable payment list below the map.
- Bengaluru only, with made-up shops and payments.
- Shop locations are assumed to be known.
- Every sample payment is completed.

## What it leaves out
- Trip replay
- Distance from me, or any location permission
- Budgeting and financial advice
- Changes to the payment flow
- Login, bank connections or real payments
- A laptop layout, for now

## Categories
Food and cafes, Groceries and shopping, Health and pharmacy, Travel and fuel. They are always shown with icons.

## Tech stack
- **Vite + React + TypeScript:** app framework and build tool
- **MapLibre GL JS:** open-source map library
- **OpenFreeMap:** free map tiles, with no API key
- **Maputnik:** free, open-source map style editor
- **Plain CSS:** styling
- **Local JSON files:** dummy data
- **GitHub Pages + GitHub Actions:** free hosting, updated on every push to `master`

## Later
- Google Pay wrap, with the map as its main focus

## Open questions
- Does the teacher accept Maputnik instead of Mapbox Studio, which the assignment asks for?
- How should the filter pop-ups look and work?
