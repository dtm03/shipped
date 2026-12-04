# shipped

**shipped** is a UI/UX prototype: compare transport orders across the DACH region, similar to a comparison portal (e.g. Check24), but for logistics: truck, rail, and part-load on free capacity.

> Demo without a backend. All data, accounts, and prices are simulated locally in the browser. Suitable for showing the product idea, flows, and interface, not for real operation.

## Idea

In logistics, price transparency is often lacking, as is a simple entry point for small shipments (partial moves, pallets, timber) as well as for larger volumes. **shipped** bundles the following into a single order:

- **Comparison** of multiple offers (price, transit time, CO₂ indicator, safety ratings)
- **Transport modes**: direct truck, rail (from longer distances), part-load in trucks already on the road
- **Profile** with saved pickup addresses, requests, chat simulation, and reviews after transport
- **Two roles in the demo**: customer (private/business) and provider (freight forwarder/rail) with registration and a provider portal

The names of the freight forwarders, ratings, and prices are **entirely fictional** and serve illustration purposes only.

## What the demo should show

| Topic           | Implementation in the demo                                                                                     |
| --------------- | -------------------------------------------------------------------------------------------------------------- |
| Core flow       | Enter order → filter/sort result list → contact provider → history in profile                                  |
| Trust           | Star ratings for safety, punctuality, communication; "verified providers"                                      |
| Product thinking | Target groups private vs. business, provider onboarding, price disclaimer                                     |
| Design          | Calm, minimalist UI (light, lots of white space, accent color)                                                 |

## Tech stack

- [React](https://react.dev/) 18 + [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vitejs.dev/) (build & dev server)
- [React Router](https://reactrouter.com/) (client-side routing)
- No UI library — custom CSS in `src/styles.css`
- State & persistence: `localStorage` (`src/lib/store.ts`), key `shipped:v2`

## Routes

| Path                         | Content                                                         |
| ---------------------------- | --------------------------------------------------------------- |
| `/`                          | Home page with search and example orders                        |
| `/suche?…`                   | Comparison results (query parameters from the search form)      |
| `/anbieter`                  | Overview of demo providers                                      |
| `/anbieter/:id`              | Provider profile with reviews                                   |
| `/profil`                    | Customer profile (addresses, requests, reviews)                 |
| `/anmelden`, `/registrieren` | Demo login/registration (customer or business/provider)         |
| `/anbieter/portal`           | Provider dashboard after provider login                         |

## Run locally

```bash
npm install
npm run dev
```

In the browser: [http://localhost:5173](http://localhost:5173)
