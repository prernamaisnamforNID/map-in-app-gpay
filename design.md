# Google Pay: Places You've Paid At

A living record of what has been decided. New features are added as they are agreed.

**Last updated:** 23 December 2026
**Status:** Design stage. Nothing has been built yet.

## 1. Overview

### Problem
Google Pay shows past payments as a list by date, with no map. It is hard to remember where a payment was made, especially when the receiver's name doesn't match the shop you remember.

### Aim
Help people recall the physical places they have paid at. This covers two needs:
- **Finding:** "Where was this payment made?"
- **Looking back:** "Where have I been paying?"

### Origin
On a trip to Coorg, many UPI payments were made at unfamiliar shops. Back in Bengaluru, it was hard to match them to places, and timestamps had to be used to piece the visits together.

### Audience
Frequent UPI users who pay in person at different places: students, working professionals and travellers.

## 2. Features

### Feature 1: Zoom from area totals to shops (decided)

Zoomed out, the map shows how much was spent in each neighbourhood. Zoomed in, it shows the individual shops.

| | Zoomed out | Zoomed in |
|---|---|---|
| **Shows** | One ring per neighbourhood | One pin per shop |
| **Number** | Total spent in the neighbourhood | Total spent at that shop |
| **Label** | Neighbourhood name and number of payments | Shop name |
| **Colour** | Ring segments show the share of each category | Pin colour and icon show the category |
| **Tap** | Zooms in until its shops fit the screen | Highlights that shop's payments in the list |

**Transition**
- Zooming in: the ring opens and its shops move outwards from its centre.
- Zooming out: the shops move back into the ring.
- The change happens once, at a set zoom level.

**Rules**
- Payments are grouped by neighbourhood name, not by distance on screen.
- The shop totals in a neighbourhood always add up to its ring.
- Failed payments are not counted.
- Ring size grows with the amount, between a minimum and a maximum size.
- Where pins are crowded, some shrink to small dots and expand on further zoom. They do not form new groups.

**Categories:** food and drink, shopping, health and other.

**Reference:** [MapLibre example: HTML clusters with custom properties](https://maplibre.org/maplibre-gl-js/docs/examples/display-html-clusters-with-custom-properties/). We borrow the ring style and the feeling of splitting, not the automatic grouping.

_More features will be added here as they are decided._

## 3. Design decisions

### Content
| Decision | Reason |
|---|---|
| Show payments to physical shops only | Payments to people and online payments have no meaningful place |
| Assume every shop payment has a correct location | Working out the location is a separate problem, set aside for this version |
| Bengaluru only | Keeps the first version small |
| Made-up shops and payments at realistic Bengaluru locations | The project will be public |

### Screen layout
- **Top:** a search bar and filters, the same as in Google Pay (status, payment method, date, amount).
- **Middle:** the map.
- **Bottom:** an expandable payment list.
- **List rows:** receiver name, date and amount, as in the original app. Each row is a single payment.

### Look and feel
- Follows the existing Google Pay and Google Maps interface.
- Pins are white bubbles with a coloured category icon and an amount, similar to Google Maps.
- A small "Concept Prototype, not affiliated with Google" badge. No Google logo.

### Map style
- **Base:** light and clean, starting from OpenFreeMap's Positron style.
- **Emphasise:** parks, lakes, metro stations, main roads and area names, because they help people remember a place.
- **Hide:** other shops and restaurants, so the user's own places stand out.

### Platform
- Designed for mobile and demonstrated on an Android phone.
- Runs in the browser, and can be added to the home screen.

## 4. Tech stack

| Part | Choice | Why |
|---|---|---|
| App | Vite + React + TypeScript | Keeps the map, list and filters in sync |
| Map | MapLibre GL JS | Open-source map library |
| Map tiles | OpenFreeMap | Free, with no API key |
| Map style | Maputnik | Free, open-source style editor |
| Styling | Plain CSS with variables, flexbox and grid | No heavy UI framework |
| Data | Local JSON files | No backend needed for made-up data |
| Hosting | GitHub Pages + GitHub Actions | Free, and updates on every push |

### Technical notes
- Rings and pins are drawn as custom HTML markers on the MapLibre map.
- MapLibre's built-in clustering is not used, because it groups by distance on screen.
- Each shop is stored once, with its name, location, neighbourhood and category. Payments refer to the shop.
- All totals are calculated by the app, never typed in.
- Vite's `base` setting must match the repository name for GitHub Pages to work.

## 5. Out of scope
- Real payments, login or bank connections
- Budgeting or financial advice
- Working out a shop's location from a payment
- Asking for the user's location, or showing distance from the user
- Trip replay

## 6. Ideas for later
Discussed, but not decided in detail:
- **Google Pay wrap:** a yearly recap, similar to Spotify Wrapped, with the map as its main focus. Planned after the map screen works.

## 7. Open questions
- [ ] Does the teacher accept Maputnik instead of Mapbox Studio, which the assignment asks for?
- [ ] At which zoom level should rings change into pins?
- [ ] Which neighbourhoods and shops go into the sample data?

## 8. Change log
| Date | Change |
|---|---|
| 23 Dec 2026 | First version. Feature 1 (zoom from area totals to shops) decided. Pins show the total at a shop instead of the last payment. |
