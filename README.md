# Befiqrr redesign concept

An unsolicited redesign of [befiqrr.com](https://www.befiqrr.com), made as a portfolio piece. It is not the official site and is not affiliated with Befiqrr. Every page says so in a slim bar at the top and again in the footer.

Three pages, hand-written HTML, CSS and JavaScript, with no build step and no dependencies:

| Page | What it shows |
|---|---|
| `public/index.html` | Home: value proposition, the three starting points, how it works, the free review, a live SIP calculator, the app, and who you're dealing with |
| `public/review.html` | Free portfolio review: what you get, how to get a CAS statement, and a validated request form (nothing is sent) |
| `public/plan.html` | Goal planner: SIP with yearly step-up, goal with inflation, and one-time investment, each with a chart |

## Structure

```
public/
  css/tokens.css     colour, type, space, radius and motion tokens
  css/site.css       layout and components, in page order
  js/finance.js      SIP, lumpsum, goal and inflation maths; rupee formatting
  js/site.js         header, menu, accessible tabs, hero mockup, home calculator
  js/review.js       review form validation
  js/plan.js         goal planner and its SVG chart
  img/favicon.svg
firebase.json        Firebase Hosting config
DESIGN-NOTES.md      the design and marketing decisions, for talking through the work
```

## Run locally

The scripts are ES modules, so open the site through a server, not as a file:

```bash
cd public && python3 -m http.server 5180
```

Then open http://localhost:5180.

## Deploy to Firebase Hosting

Live at https://befiqrr-concept.web.app. The project ID is set in `.firebaserc`, so with the Firebase CLI (`npm install -g firebase-tools`) and access to the project:

```bash
firebase login
```

```bash
firebase deploy --only hosting
```

`firebase.json` serves `public/` with clean URLs (`/review` as well as `/review.html`), short caching for CSS and JS, and `noindex` headers so the concept never competes with the real site in search.

## Notes

- Header and footer are repeated in each page rather than templated, to keep the project build-free. With more pages, a small static generator (Eleventy, Astro) would be the next step.
- All Befiqrr facts (ARN, EUIN, address, hours, grievance email, store links) come from the live site in December 2026. The goals in the phone mockup are labelled as illustrations.
- Calculators use monthly compounding with SIP instalments at the start of each month, the convention most Indian fund house calculators use.
