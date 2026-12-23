# UI Design Specification: Places You've Paid At

How the prototype looks and behaves. The product brief is in the root `design.md`.

**Last updated:** 23 December 2026

**Look:** stay close to Google Pay's transaction history and Google Maps' pins. No Google logo. Light mode, Android phone first.

## Colours

### Categories
| Category | Icon | Colour |
|---|---|---|
| Food and cafes | Fork and knife | `#E8710A` |
| Groceries and shopping | Shopping cart | `#188038` |
| Health and pharmacy | Pharmacy cross | `#D93025` |
| Travel and fuel | Fuel pump | `#1A73E8` |

Each category keeps the same colour and icon in the rings, pins and list. These colours were chosen because the ring segments are easy to tell apart.

### Interface
| Use | Colour |
|---|---|
| Surface | `#FFFFFF` |
| Month header | `#F0F4F9` |
| Main text | `#1F1F1F` |
| Secondary text | `#444746` |
| Filter outline | `#747775` |
| Highlighted row | `#D3E3FD` |
| Selected filter | `#D3E3FD` |
| Main button and chosen option | `#0B57D0` |

## Type and spacing
All sizes are in pixels.
- **Font:** Roboto, regular and medium
- **Text sizes:** month 22, receiver 16, date and filters 14, pin amount 13, badge 11
- **Corners:** filters 8, pins 16, list 28
- **Tap area:** at least 48 x 48

## Layout
- Search bar and filters on top, map in the middle, expandable list at the bottom.

## Components
- **Search bar:** rounded, fixed at the top.
- **Filters:** in this order: Date, Status, Payment method, Amount. They change both the list and the map.
- **Date button:** always looks selected and shows the current period, such as "This month".
- **Date pop-up:** slides up from the bottom over a dark overlay. It has a title, a close button, three choices (pick one), **Clear all** and **Apply**.
- **Area ring:** total spent in the centre, with segments by category. Bigger totals make bigger rings, within a minimum and maximum size. The name appears only after tapping.
- **Shop pin:** white bubble with the category icon and the total spent at that shop. The name appears only after tapping. Crowded pins may overlap. The arrow is joined to the bubble, and both share one shadow.
- **Payment list:** expandable and grouped by month. Each row shows one payment: receiver, date and amount.
- **Badge:** "Concept Prototype, not affiliated with Google".

## Interactions
- Pinch to zoom in and out.
- Rings change to pins at about zoom 13.5.
- Tap a ring: show its name.
- Tap a pin: show its name and highlight its payments in the list.
- Tap a payment: move the map to that shop.
- Tap the Date button: open the Date pop-up.
- Apply: update the rings, pins and list, then close.
- Clear all: go back to This month.
- Close: keep the current period.

## Map style
- Light base, starting from OpenFreeMap's Positron style.
- Parks, lakes, metro stations and main roads stand out.
- Other shops are hidden.

## Accessibility
- Controls have clear labels and a visible focus outline.
- Colour is never the only cue.

## Left for later
Do not build these until asked:
- Fixing the overlapping rings around Koramangala
- A message when the map can't load
- Long shop names that run off the screen
- Whether search should look beyond the chosen period

## Still to decide
Ask before building:
- How the Status, Payment method and Amount pop-ups look and work
- What counts as "today" in the app

## Figma reference
[Map in App - Designs](https://www.figma.com/design/qWKBeXyw4kzvtmTEBojR0H/Map-in-App---Designs?node-id=8-396). Use the components with **Colours = B**.

Date filter screens: [Map opens, Date filter, Last 90 days, Zoomed in](https://www.figma.com/design/qWKBeXyw4kzvtmTEBojR0H/Map-in-App---Designs?node-id=13-277)
