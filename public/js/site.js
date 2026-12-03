import { sipValue, rupeesShort } from "./finance.js";

const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");

/* Header: hairline once the page scrolls, and the small-screen menu. */

const header = document.querySelector("[data-header]");
if (header) {
  const sentinel = document.createElement("div");
  sentinel.setAttribute("aria-hidden", "true");
  header.before(sentinel);
  new IntersectionObserver(([entry]) => {
    header.classList.toggle("is-stuck", !entry.isIntersecting);
  }).observe(sentinel);
}

const toggle = document.querySelector("[data-menu-toggle]");
const nav = document.getElementById("site-nav");
if (toggle && nav) {
  const setOpen = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("is-open", open);
  };
  toggle.addEventListener("click", () => setOpen(toggle.getAttribute("aria-expanded") !== "true"));
  nav.addEventListener("click", (e) => { if (e.target.closest("a")) setOpen(false); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
      setOpen(false);
      toggle.focus();
    }
  });
}

/* Range inputs paint their filled side in WebKit through --fill. */

export function paintRange(input) {
  const pct = ((input.value - input.min) / (input.max - input.min)) * 100;
  input.style.setProperty("--fill", `${pct}%`);
}
document.querySelectorAll('input[type="range"]').forEach((input) => {
  paintRange(input);
  input.addEventListener("input", () => paintRange(input));
});

/* Accessible tabs: arrow keys move between tabs, Home and End jump. */

export function wireTabs(tablist, onSelect) {
  const tabs = [...tablist.querySelectorAll('[role="tab"]')];
  const select = (tab, focus = true) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
    });
    if (focus) tab.focus();
    onSelect(tab);
  };
  tablist.addEventListener("click", (e) => {
    const tab = e.target.closest('[role="tab"]');
    if (tab) select(tab, false);
  });
  tablist.addEventListener("keydown", (e) => {
    const i = tabs.indexOf(document.activeElement);
    if (i < 0) return;
    const next = {
      ArrowRight: tabs[(i + 1) % tabs.length],
      ArrowLeft: tabs[(i - 1 + tabs.length) % tabs.length],
      Home: tabs[0],
      End: tabs[tabs.length - 1],
    }[e.key];
    if (next) {
      e.preventDefault();
      select(next);
    }
  });
  return select;
}

/* Hero phone: example goals. */

const GOALS = {
  education: { name: "Daughter's college", target: "₹25 L", year: "2038", sip: "₹9,500", pct: 42 },
  retirement: { name: "Retire at 55", target: "₹2.5 Cr", year: "2051", sip: "₹18,000", pct: 18 },
  home: { name: "Down payment on a flat", target: "₹30 L", year: "2031", sip: "₹32,000", pct: 61 },
};

const goalsRoot = document.querySelector("[data-goals]");
if (goalsRoot) {
  const panel = goalsRoot.querySelector('[role="tabpanel"]');
  const ring = goalsRoot.querySelector("[data-goal-ring]");
  const pctEl = goalsRoot.querySelector("[data-goal-pct]");
  const fields = ["name", "target", "year", "sip"].map((key) => [key, goalsRoot.querySelector(`[data-goal-${key}]`)]);
  let frame;

  const countTo = (from, to) => {
    cancelAnimationFrame(frame);
    if (reduceMotion.matches) {
      pctEl.textContent = to;
      return;
    }
    const start = performance.now();
    const step = (now) => {
      const t = Math.min((now - start) / 700, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      pctEl.textContent = Math.round(from + (to - from) * eased);
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  };

  wireTabs(goalsRoot.querySelector('[role="tablist"]'), (tab) => {
    const goal = GOALS[tab.dataset.goal];
    fields.forEach(([key, el]) => { el.textContent = goal[key]; });
    ring.style.setProperty("--p", goal.pct);
    countTo(Number(pctEl.textContent), goal.pct);
    panel.setAttribute("aria-labelledby", tab.id);
  });
}

/* Home page SIP calculator. */

const quick = document.querySelector("[data-quick-calc]");
if (quick) {
  const out = (name) => quick.querySelector(`[data-out="${name}"]`);
  const update = () => {
    const amount = Number(quick.amount.value);
    const years = Number(quick.years.value);
    out("amount").textContent = rupeesShort(amount);
    out("years").textContent = `${years} ${years === 1 ? "year" : "years"}`;
    out("value").textContent = rupeesShort(sipValue(amount, 12, years));
    out("invested").textContent = rupeesShort(amount * years * 12);
  };
  quick.addEventListener("input", update);
  quick.addEventListener("submit", (e) => e.preventDefault());
  update();
}
