# Befiqrr redesign: the thinking behind it

A short account of what I changed and why, to go with the concept.

## What the current site gets wrong

- **No reason to choose Befiqrr.** "Investing made simple. Plan better. Stay Befiqr." could belong to any fund platform. Groww and Zerodha already make investing simple and cheap. What they can't offer is a person who knows your goals, and the site never says that.
- **Too many first actions.** The first screen offers Start SIP, Distributor login and Client login, and loans against mutual funds come second. A first-time investor and a sub-distributor are fighting for the same screen.
- **The best offer is buried.** The free portfolio review is the lowest-risk way to start a relationship with someone who already invests, and it sits two-thirds of the way down.
- **Weak proof.** Two generic testimonials do little in a category where people worry about being sold to. The real trust signals (AMFI registration, an office in Jayanagar, a grievance process) appear only as small badges.
- **Craft.** It's built on a site builder: 17 `h3`s and no `h2`s, 32 images without alt text, emoji as icons, testimonials and feature cards rendered as images, text that fades in late on phones, 20 tap targets under 32px, and a WhatsApp link that's missing its country code.

## Decisions

**1. Position on the name.** *Befiqr* means "free of worry", and that's a stronger promise than "simple". The headline, "Invest with a plan. Then stop worrying about it.", says what you do and what you get. A dark band then spells the word out in Devanagari, which gives the brand a moment no competitor can copy.

**2. One primary action: the free portfolio review.** Most of the people who find a distributor already have SIPs on some app. A free review costs them nothing, gives Befiqrr a real conversation, and leads naturally to consolidation. "Start a SIP" stays as a secondary text link for people who are ready. Distributor content moves to the footer, and Client login sits quietly in the nav.

**3. Lead with the visitor's situation, not a feature grid.** "Where you're starting from" names three real situations in the visitor's own words (a pile of SIPs on an app, savings sitting in the bank, a big goal) and sends each to the right next step. It replaces the six-icon fund-category grid, which explains products before anyone has asked.

**4. Transparency as proof.** I didn't invent testimonials or numbers. "Who you're dealing with" lists the registered entity, ARN, EUIN, office address, hours, the grievance email with its 7-day promise, and how distributors are paid. For an MFD, saying plainly that fund houses pay a commission on regular plans is the most credible thing on the page. *(Confirm the exact wording with Befiqrr before going live.)*

**5. Compliance built into the copy.** No return promises anywhere. The calculators call 12% "an illustration, not a forecast" and say returns can be negative. The AMFI risk line appears on every page, the loan offer keeps its lender-approval caveat, and the copy says "suggests funds", never "advises", to stay inside what a distributor may do.

**6. Evolve the brand rather than replace it.** It keeps the name, the rising-bars idea in the mark and a green family, but moves from bright #0BC227 to a deep forest green with warm paper neutrals: calmer and more trustworthy for money. The bright green survives as the signal colour on dark surfaces. DM Sans stays for UI continuity, paired with Newsreader, a serif for headlines that feels human and considered next to the all-sans fintech apps.

**7. Show the product's thinking.** The hero phone is an HTML stand-in for a Flutter screen: a goal card with a progress ring and a segmented control you can tap through (with keyboard support). It shows the goal-first model the whole site argues for. As a Flutter build it would be a `CustomPainter` ring, a `SegmentedButton` and an `AnimatedSwitcher`.

**8. Calculators that actually help.** The planner works backwards from a goal (today's cost, inflation, years) to a monthly figure, supports yearly step-ups, and draws an invested-against-value chart. The maths is in one small, testable module (`finance.js`).

## Craft and accessibility

- Semantic structure: one `h1` per page, a real heading outline, landmarks, a skip link, `aria-current` in the nav.
- Accessible tabs (arrow keys, Home and End), a live region for results, a chart with a text description, and form errors linked to their fields that move focus to the first problem.
- A visible focus ring on everything, buttons and form controls at least 44px tall (footer links at least 24px), body text above 7:1 contrast on paper and small print above 4.5:1, and `prefers-reduced-motion` respected.
- No images to download apart from the SVG favicon. Fonts come from Google Fonts with the Devanagari face subset to the one word it shows. No frameworks, no tracking.
- Checked at 390px and 1280px with no sideways scrolling and no console errors.

## What I'd do next with the team

- Real app screenshots and a proper SVG logo.
- The review flow as a real product: CAS upload with password handling, then a parsed summary.
- Analytics on the review funnel (start, upload, submit) to test the headline against the current one.
- Malayalam, Kannada and Hindi versions if the audience is mostly regional.
