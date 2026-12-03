# Befiqrr redesign concept

An unsolicited redesign of [befiqrr.com](https://www.befiqrr.com), made as a portfolio piece. It is not the official site and is not affiliated with Befiqrr. Every page says so in a slim bar at the top and again in the footer.

It keeps Befiqrr's own logo, colours and fonts. What changes is the layout, the words, and the way the page moves and responds.

Hand-written HTML, CSS and JavaScript, with no build step and no dependencies:

| Page | What it shows |
|---|---|
| `public/index.html` | Home: seven money tools up front, a scroll-driven tour of the app, the download, loans against funds, the free review, and who you're dealing with |
| `public/review.html` | Free portfolio review: what you get, how to get a CAS statement, and a validated request form (nothing is sent) |
| `public/404.html` | Not found |

## Structure

```
public/
  css/tokens.css     Befiqrr's colours and fonts, plus type, space, radius and motion tokens
  css/main.css       layout and components, in page order
  js/finance.js      SIP, lumpsum, goal, retirement and withdrawal maths; rupee formatting
  js/home.js         the money tools, the app tour, the phone dock and scroll reveals
  js/header.js       sticky header and the small-screen menu (every page)
  js/review.js       review form validation
  img/               logo and bull image from befiqrr.com, favicon
firebase.json        Firebase Hosting config
DESIGN-NOTES.md      the design decisions, for talking through the work
```

## The money tools

Each tool is one entry in `TOOLS` in `js/home.js`: a list of fields (sliders or choices) and a `compute` function that returns the answer, a sentence, a visual and the line that hands over to the app. Adding a tool means adding an entry and a tab button.

| Question | Maths |
|---|---|
| How much will my SIP grow? | Monthly compounding, instalments at the start of each month, optional yearly step-up |
| What does my goal need each month? | Today's cost grown by inflation, then the SIP that reaches it |
| How much do I need to retire? | Expenses grown to retirement, then the present value of a payout that rises with inflation until 85, with the pot earning 7% |
| What will a one-time investment become? | Annual compounding |
| How long will my savings last? | A month-by-month withdrawal run, capped at 50 years |
| Can I borrow against my funds? | Up to 50% of fund value, as Befiqrr's loan offer states |
| Which kind of fund suits me? | Time frame and reaction to a fall map to a fund category; ELSS added only when the money can stay three years |

Money sliders move along 1, 1.5, 2, 2.5 … steps per decade, so the same slider is useful at ₹5,000 and at ₹5 crore.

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

`firebase.json` serves `public/` with clean URLs, short caching for CSS, JS and images, `noindex` headers so the concept never competes with the real site in search, and a redirect from the old `/plan` page to the tools.

## Notes

- Header and footer are repeated in each page rather than templated, to keep the project build-free.
- All Befiqrr facts (ARN, EUIN, address, hours, grievance email, store links, loan terms) come from the live site in December 2026. Figures on the app screens are examples and are labelled as such.
- The app screens are built in HTML rather than taken from the site, because the only product image there is a mockup with unreadable text.
