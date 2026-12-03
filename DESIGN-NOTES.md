# Befiqrr redesign: the thinking behind it

A short account of what I changed and why, to go with the concept.

## The brief I set myself

Befiqrr's business runs through its app. The website's job is to get people to download it, and to give them a reason to trust a distributor they have never met. The current site has useful tools, but they sit below a generic hero and a wall of features. So the rule for this redesign was: keep the brand exactly as it is (logo, greens, Nunito Sans, DM Sans, Oxygen on buttons) and change only the layout, the words and the interactions.

## What the current site gets wrong

- **The useful part is hidden.** The calculators are the most helpful thing on the site, and they are several scrolls down.
- **No clear next step.** Start SIP, Distributor login and Client login compete in the first screen, and the app is mentioned without a reason to get it.
- **Weak proof.** Two generic testimonials do little in a category where people worry about being sold to. The real trust signals (AMFI registration, an office in Jayanagar, a grievance process) appear only as small badges.
- **Craft.** It's built on a site builder: 17 `h3`s and no `h2`s, 32 images without alt text, emoji as icons, testimonials rendered as images, text that fades in late on phones, and small tap targets.

## Decisions

**1. Open with a question, not a slogan.** The first screen asks "What do you want to figure out today?" and lists seven real questions people ask about money, in their own words. Picking one opens the tool right there. The visitor gets something useful before being asked for anything.

**2. Every answer hands over to the app.** Each result ends with one line tied to that answer ("Start this ₹10,000 SIP in the app in under two minutes") and the store buttons. The tools earn the download instead of standing next to it.

**3. One idea per tool screen.** Inputs on one side; on the other a single large figure, one plain sentence that explains it, and one visual. The figure rolls to its new value as you drag, so cause and effect are easy to see.

**4. Show the app, don't describe it.** A scroll-driven tour: on desktop the phone stays in place while five steps scroll past and the screen follows (sign in, goals, a SIP, the portfolio, a loan). On phones you swipe the phone itself. The screens mirror what the visitor just did in the tools, so the app feels like the same desk, with their real money in it.

**5. Sales sections stay, in order of intent.** Download, then loans against funds (with a button that opens the loan tool), then the free portfolio review for people who already invest, then the trust details. On phones a single "Get the Befiqrr app" bar appears once the tools are behind you, and steps aside at the download section so the same button is never on screen twice.

**6. Transparency as proof.** No invented testimonials or numbers. "Who you're dealing with" lists the registered entity, ARN, EUIN, office, hours, the grievance email with its 7-day promise, and how distributors are paid.

**7. Compliance built into the copy.** No return promises. Every tool says its figures are illustrations at a fixed return, the fund finder names categories rather than schemes, the loan figures keep their lender caveat, and the AMFI risk line appears on every page.

## Craft and accessibility

- One `h1` per page, a real heading outline, landmarks and a skip link.
- The questions are accessible tabs (arrow keys, Home and End). Sliders announce their value in words ("₹10,000", "15 years"). The answer is a live region, and charts carry a text description.
- Bright green (#0BC227) fails contrast as text, so it is used for fills and marks only; text links use Befiqrr's darker #097D2C.
- Visible focus everywhere, 44px touch targets, and `prefers-reduced-motion` turns off the count-ups, chart drawing, smooth scrolling and reveals.
- Checked at 390px and 1280px with no sideways scrolling and no console errors.

## In Flutter

The tools and the tour map directly to the app: each tool is a `Form` of `Slider`s feeding a pure Dart function (the same maths as `finance.js`), the rolling figure is a `TweenAnimationBuilder`, the chart a `CustomPainter`, and the tour a `PageView` linked to a step list.

## What I'd do next with the team

- Real app screenshots and an SVG logo.
- Deep links from each tool's answer into the matching app screen, with the numbers already filled in.
- Analytics on tool use and store clicks, to see which questions bring downloads.
- Kannada and Hindi versions if the audience is mostly regional.
