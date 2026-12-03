import "./header.js";
import {
  sipForTarget,
  inflate,
  sipPath,
  lumpsumPath,
  retirementCorpus,
  swpRun,
  rupees,
  rupeesShort,
} from "./finance.js";

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

/* Slider steps ------------------------------------------------------------
   Money spans from a few thousand to a few crore, so a straight slider is
   useless at one end. These steps go 1, 1.5, 2, 2.5, 3, 4 … 9 per decade. */

function moneySteps(min, max) {
  const out = [];
  const marks = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 7, 7.5, 8, 9];
  for (let p = 10 ** Math.floor(Math.log10(min)); p <= max; p *= 10) {
    for (const m of marks) {
      const v = Math.round(m * p);
      if (v >= min && v <= max) out.push(v);
    }
  }
  return out;
}

const nearestIndex = (steps, value) =>
  steps.reduce((best, v, i) => (Math.abs(v - value) < Math.abs(steps[best] - value) ? i : best), 0);

const pct = (n) => `${Number.isInteger(n) ? n : n.toFixed(1)}%`;
const yrs = (n) => `${n} ${n === 1 ? "year" : "years"}`;

/* Field helpers ----------------------------------------------------------- */

const money = (name, label, min, max, value) => ({
  type: "range", name, label, steps: moneySteps(min, max), value, format: rupees,
});
const number = (name, label, min, max, step, value, format) => ({
  type: "range", name, label, min, max, step, value, format,
});
const choice = (name, label, options, value, onPick) => ({
  type: "choice", name, label, options, value, onPick,
});

const GOALS = {
  education: { label: "Child's education", cost: 2000000 },
  home: { label: "A home", cost: 5000000 },
  wedding: { label: "A wedding", cost: 1500000 },
  car: { label: "A car", cost: 1000000 },
  travel: { label: "A big trip", cost: 300000 },
};

const FUNDS = {
  liquid: ["Liquid or overnight funds", "Park money you need soon. Low swings, easy to withdraw."],
  shortDebt: ["Short duration debt funds", "Steadier than equity, usually better than a savings account."],
  arbitrage: ["Arbitrage funds", "Low risk, taxed like equity. Good for one to three years."],
  conservative: ["Conservative hybrid funds", "Mostly debt with a little equity for growth."],
  baf: ["Balanced advantage funds", "Shift between equity and debt as markets move, so falls hurt less."],
  index: ["Large cap index funds", "India's biggest companies at a low cost. A simple core."],
  flexi: ["Flexi cap funds", "The manager can buy companies of any size. A good long-term core."],
  midcap: ["Mid cap funds", "Faster growth, bigger falls. For money you won't touch for years."],
  elss: ["ELSS tax-saving funds", "Equity funds that cut your tax under the old regime. Locked in for 3 years."],
};

/* The tools --------------------------------------------------------------- */

const TOOLS = {
  sip: {
    fields: [
      money("monthly", "Monthly SIP", 500, 200000, 10000),
      number("years", "For how long", 1, 40, 1, 15, yrs),
      number("rate", "Expected return a year", 6, 16, 0.5, 12, pct),
      number("stepUp", "Raise it every year by", 0, 20, 1, 0, (n) => (n ? pct(n) : "No raise")),
    ],
    compute({ monthly, years, rate, stepUp }) {
      const path = sipPath(monthly, rate, years, stepUp);
      const { value, invested } = path.at(-1);
      return {
        label: `In ${yrs(years)} your SIP could be worth`,
        figure: value,
        sentence: `You put in <b>${rupeesShort(invested)}</b>. At ${pct(rate)} a year it grows to about <b>${rupeesShort(value)}</b>, so <b>${rupeesShort(value - invested)}</b> is growth.`,
        visual: { chart: path, series: ["value", "invested"], legend: ["What it's worth", "What you put in"] },
        handoff: `Start this ${rupees(monthly)} SIP in the app in under two minutes.`,
      };
    },
  },

  goal: {
    fields: [
      choice("goal", "What are you saving for?", Object.entries(GOALS).map(([value, g]) => ({ value, label: g.label })), "education",
        (value, state) => { state.cost = GOALS[value].cost; }),
      money("cost", "What it costs today", 50000, 50000000, 2000000),
      number("years", "When you need it", 1, 30, 1, 10, (n) => `In ${yrs(n)}`),
      number("inflation", "Prices rise each year by", 3, 10, 0.5, 6, pct),
      number("rate", "Expected return a year", 6, 16, 0.5, 12, pct),
    ],
    compute({ goal, cost, years, inflation, rate }) {
      const future = inflate(cost, inflation, years);
      const monthly = sipForTarget(future, rate, years);
      const invested = monthly * years * 12;
      const growth = Math.max(0, Math.round((1 - invested / future) * 100));
      return {
        label: "Save this much every month",
        figure: monthly,
        sentence: `${GOALS[goal].label} costs ${rupeesShort(cost)} today. With prices rising ${pct(inflation)} a year, plan for <b>${rupeesShort(future)}</b> in ${yrs(years)}.`,
        visual: { share: [[100 - growth, `You put in ${100 - growth}%`], [growth, `Growth ${growth}%`]] },
        handoff: `Set "${GOALS[goal].label}" as a goal in the app and watch it fill up.`,
      };
    },
  },

  retire: {
    fields: [
      number("age", "Your age now", 20, 59, 1, 30, (n) => `${n}`),
      number("retireAt", "Retire at", 40, 70, 1, 60, (n) => `${n}`),
      money("expense", "Monthly expenses today", 10000, 500000, 50000),
      number("inflation", "Prices rise each year by", 3, 10, 0.5, 6, pct),
      number("rate", "Return until you retire", 6, 16, 0.5, 12, pct),
    ],
    compute({ age, retireAt, expense, inflation, rate }) {
      if (retireAt <= age) {
        return {
          label: "You'll need at retirement",
          figure: null,
          text: "Check the ages",
          sentence: "Pick a retirement age that's after your age now.",
          handoff: "The app keeps your retirement goal in view, year after year.",
        };
      }
      const { corpus, firstMonth } = retirementCorpus({ age, retireAt, monthlyToday: expense, inflationPct: inflation });
      const sip = sipForTarget(corpus, rate, retireAt - age);
      return {
        label: `You'll need at ${retireAt}`,
        figure: corpus,
        sentence: `Your ${rupeesShort(expense)} a month today becomes <b>${rupeesShort(firstMonth)}</b> a month by ${retireAt}. This pot pays that, rising with prices, until 85.`,
        visual: {
          list: [
            [`${rupees(sip)} a month`, `SIP to start now, for ${yrs(retireAt - age)}`],
            [`${rupees(sipForTarget(corpus, rate, Math.max(1, retireAt - age - 5)))} a month`, "If you wait five more years to start"],
          ],
        },
        handoff: "Make retirement a goal in the app and see if you're on track.",
        note: "Assumes the pot earns 7% a year after you retire and lasts until 85. For illustration.",
      };
    },
  },

  lumpsum: {
    fields: [
      money("amount", "One-time investment", 5000, 50000000, 100000),
      number("years", "Left for", 1, 40, 1, 10, yrs),
      number("rate", "Expected return a year", 6, 16, 0.5, 12, pct),
    ],
    compute({ amount, years, rate }) {
      const path = lumpsumPath(amount, rate, years);
      const { value } = path.at(-1);
      return {
        label: `In ${yrs(years)} it could be worth`,
        figure: value,
        sentence: `<b>${rupeesShort(amount)}</b> left alone at ${pct(rate)} a year grows <b>${(value / amount).toFixed(1)} times</b>.`,
        visual: { chart: path, series: ["value", "invested"], legend: ["What it's worth", "What you put in"] },
        handoff: "Invest a lump sum in the app, or spread it out with an STP.",
      };
    },
  },

  swp: {
    fields: [
      money("corpus", "Money you have invested", 100000, 50000000, 5000000),
      money("monthly", "You take out each month", 1000, 1000000, 40000),
      number("rate", "It keeps earning a year", 4, 12, 0.5, 8, pct),
    ],
    compute({ corpus, monthly, rate }) {
      const run = swpRun(corpus, monthly, rate);
      const y = Math.floor(run.months / 12);
      const m = run.months % 12;
      const text = run.lasts ? "50+ years" : y ? `${yrs(y)}${m ? ` ${m} mo` : ""}` : `${m} months`;
      return {
        label: "Your money lasts about",
        figure: null,
        text,
        sentence: run.lasts
          ? `Taking ${rupees(monthly)} a month, the pot grows faster than you spend it. It's still <b>${rupeesShort(run.balance)}</b> after 50 years.`
          : `You'd take out <b>${rupeesShort(run.withdrawn)}</b> in all, more than the ${rupeesShort(corpus)} you started with, because the rest keeps earning.`,
        visual: { chart: run.path, series: ["value"], legend: ["What's left"] },
        handoff: "Set up a monthly withdrawal (SWP) in the app.",
      };
    },
  },

  loan: {
    fields: [
      money("value", "Your mutual funds are worth", 50000, 50000000, 800000),
      money("need", "You need", 10000, 25000000, 200000),
    ],
    compute({ value, need }) {
      const limit = value * 0.5;
      const fits = need <= limit;
      const used = Math.min(100, Math.round((need / value) * 100));
      return {
        label: "You could borrow up to",
        figure: limit,
        sentence: fits
          ? `Your <b>${rupeesShort(need)}</b> fits. All ${rupeesShort(value)} of your funds stay invested and keep growing.`
          : `${rupeesShort(need)} is more than half your funds. You'd need about <b>${rupeesShort(need * 2)}</b> invested to borrow it.`,
        visual: { share: [[Math.max(used, 8), fits ? `Borrow ${used}%` : "Over the limit"], [100 - Math.max(used, 8), ""]] },
        handoff: "Check your real limit in the app, with your own funds.",
        note: "Up to 50% of fund value. Terms, rate and tenure depend on the lender and your eligibility.",
      };
    },
  },

  finder: {
    fields: [
      choice("horizon", "When will you need this money?", [
        { value: "short", label: "Within a year" },
        { value: "mid", label: "1 to 3 years" },
        { value: "long3", label: "3 to 5 years" },
        { value: "long", label: "5+ years" },
      ], "long"),
      choice("risk", "If it fell 20% in a bad year, you'd…", [
        { value: "low", label: "Take it out" },
        { value: "mid", label: "Wait it out" },
        { value: "high", label: "Invest more" },
      ], "mid"),
      choice("tax", "Do you want to save tax too?", [
        { value: "no", label: "No" },
        { value: "yes", label: "Yes" },
      ], "no"),
    ],
    compute({ horizon, risk, tax }) {
      const table = {
        short: { low: ["liquid"], mid: ["liquid", "arbitrage"], high: ["liquid", "arbitrage"] },
        mid: { low: ["shortDebt"], mid: ["arbitrage", "conservative"], high: ["conservative", "baf"] },
        long3: { low: ["conservative"], mid: ["baf", "index"], high: ["index", "flexi"] },
        long: { low: ["baf"], mid: ["index", "flexi"], high: ["flexi", "midcap"] },
      };
      const picks = [...table[horizon][risk]];
      if (tax === "yes" && (horizon === "long3" || horizon === "long")) picks.unshift("elss");
      const taxNote = tax === "yes" && !picks.includes("elss")
        ? " Tax-saving ELSS funds lock money in for three years, so they don't fit this time frame."
        : "";
      return {
        label: "A good place to start",
        figure: null,
        text: FUNDS[picks[0]][0],
        sentence: `Based on when you need the money and how you'd feel about a fall.${taxNote}`,
        visual: { list: picks.slice(0, 3).map((k) => FUNDS[k]) },
        handoff: "Compare real funds in each of these categories in the app.",
        note: "Fund categories only, not advice on any scheme. Mutual fund investments are subject to market risks.",
      };
    },
  },
};

const DEFAULT_NOTE = $("[data-tool-note]")?.textContent ?? "";

/* Rendering --------------------------------------------------------------- */

const panel = $("[data-tool-panel]");
const form = $("[data-inputs]");
const ui = {
  label: $("[data-answer-label]"),
  figure: $("[data-answer-figure]"),
  sentence: $("[data-answer-sentence]"),
  visual: $("[data-answer-visual]"),
  handoff: $("[data-handoff]"),
  note: $("[data-tool-note]"),
};

const state = Object.fromEntries(
  Object.entries(TOOLS).map(([key, tool]) => [key, Object.fromEntries(tool.fields.map((f) => [f.name, f.value]))]),
);
let current = "sip";
let shownFigure = 0;
let lastResult = null;

function fieldHTML(field, values) {
  const id = `f-${field.name}`;
  if (field.type === "choice") {
    const opts = field.options
      .map((o) => `<label><input type="radio" name="${field.name}" value="${o.value}"${o.value === values[field.name] ? " checked" : ""}>${o.label}</label>`)
      .join("");
    return `<fieldset class="field"><legend>${field.label}</legend><div class="choices">${opts}</div></fieldset>`;
  }
  const v = values[field.name];
  const [min, max, step, pos] = field.steps
    ? [0, field.steps.length - 1, 1, nearestIndex(field.steps, v)]
    : [field.min, field.max, field.step, v];
  const text = field.format(v);
  return `<div class="field">
    <label for="${id}">${field.label}</label>
    <output id="o-${field.name}" for="${id}">${text}</output>
    <input type="range" id="${id}" name="${field.name}" min="${min}" max="${max}" step="${step}" value="${pos}" aria-valuetext="${text}">
  </div>`;
}

function setFill(input) {
  const { min, max, value } = input;
  input.style.setProperty("--fill", `${((value - min) / (max - min)) * 100}%`);
}

function readInput(field, input) {
  return field.steps ? field.steps[Number(input.value)] : Number(input.value);
}

function renderTool(key, { animate = true } = {}) {
  current = key;
  const tool = TOOLS[key];
  form.innerHTML = tool.fields.map((f) => fieldHTML(f, state[key])).join("");
  $$("input[type=range]", form).forEach(setFill);
  if (animate && !reduceMotion.matches) {
    panel.classList.remove("is-switching");
    void panel.offsetWidth;
    panel.classList.add("is-switching");
  }
  paint({ draw: animate });
}

function paint({ draw = false } = {}) {
  const result = TOOLS[current].compute(state[current]);
  lastResult = result;
  ui.label.textContent = result.label;
  ui.sentence.innerHTML = result.sentence;
  ui.handoff.textContent = result.handoff;
  ui.note.textContent = result.note ?? DEFAULT_NOTE;

  if (result.figure == null) {
    cancelAnimationFrame(rolling);
    ui.figure.textContent = result.text;
    ui.figure.classList.add("is-text");
    shownFigure = 0;
  } else {
    ui.figure.classList.remove("is-text");
    countTo(result.figure);
  }
  ui.visual.innerHTML = visualHTML(result.visual, draw);
}

/* The big number rolls to its new value rather than jumping. */
let rolling = 0;
function countTo(target) {
  cancelAnimationFrame(rolling);
  const from = shownFigure;
  if (reduceMotion.matches || from === 0 || Math.abs(target - from) < 1) {
    shownFigure = target;
    ui.figure.textContent = rupees(target);
    return;
  }
  const start = performance.now();
  const dur = 420;
  const step = (now) => {
    const t = Math.min(1, (now - start) / dur);
    const eased = 1 - (1 - t) ** 3;
    shownFigure = from + (target - from) * eased;
    ui.figure.textContent = rupees(shownFigure);
    if (t < 1) rolling = requestAnimationFrame(step);
    else shownFigure = target;
  };
  rolling = requestAnimationFrame(step);
}

function visualHTML(visual, draw) {
  if (!visual) return "";
  if (visual.chart) return chartSVG(visual, draw);
  if (visual.share) {
    return `<div class="share" role="img" aria-label="${visual.share.map((s) => s[1]).filter(Boolean).join(", ")}">${visual.share
      .map(([w, label]) => `<i style="--w:${w}%">${label}</i>`)
      .join("")}</div>`;
  }
  if (visual.list) {
    return `<ul class="fund-picks">${visual.list.map(([b, s]) => `<li><b>${b}</b><span>${s}</span></li>`).join("")}</ul>`;
  }
  return "";
}

function chartSVG({ chart, series, legend }, draw) {
  const w = Math.max(260, Math.round(ui.visual.clientWidth || 460));
  const h = Math.round(Math.min(220, Math.max(150, w * 0.4)));
  const pad = { l: 2, r: 2, t: 22, b: 22 };
  const last = chart.at(-1).year || 1;
  const top = Math.max(1, ...chart.flatMap((p) => series.map((s) => p[s] ?? 0)));
  const x = (yr) => pad.l + (yr / last) * (w - pad.l - pad.r);
  const y = (v) => pad.t + (1 - v / top) * (h - pad.t - pad.b);
  const line = (key) => chart.map((p, i) => `${i ? "L" : "M"}${x(p.year).toFixed(1)},${y(p[key]).toFixed(1)}`).join("");

  const main = line(series[0]);
  const area = `${main}L${x(last).toFixed(1)},${y(0)}L${x(chart[0].year).toFixed(1)},${y(0)}Z`;
  const grid = [0, 0.5, 1]
    .map((f) => {
      const gy = y(top * f).toFixed(1);
      return `<line class="chart__grid" x1="0" x2="${w}" y1="${gy}" y2="${gy}"/>${f ? `<text class="chart__axis" x="0" y="${gy - 6}">${rupeesShort(top * f)}</text>` : ""}`;
    })
    .join("");
  const mid = Math.round(last / 2);
  const xLabels = [
    [0, "Now", "start"],
    [mid, `Year ${mid}`, "middle"],
    [last, `Year ${last}`, "end"],
  ]
    .map(([yr, t, a]) => `<text class="chart__axis" x="${x(yr).toFixed(1)}" y="${h - 4}" text-anchor="${a}">${t}</text>`)
    .join("");

  const paid = series[1] ? `<path class="chart__paid" d="${line(series[1])}"/>` : "";
  const svg = `<svg class="chart" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${legend[0]}: from ${rupeesShort(chart[0][series[0]])} to ${rupeesShort(chart.at(-1)[series[0]])} over ${yrs(last)}">
    ${grid}<path class="chart__area" d="${area}"/>${paid}
    <path class="chart__line${draw && !reduceMotion.matches ? " is-drawing" : ""}" pathLength="1" d="${main}"/>
    ${xLabels}
  </svg>`;
  const key = legend
    .map((l, i) => `<span><i${i ? ' class="is-paid"' : ""}></i>${l}</span>`)
    .join("");
  return `${svg}<p class="legend">${key}</p>`;
}

form.addEventListener("input", (e) => {
  const input = e.target;
  const field = TOOLS[current].fields.find((f) => f.name === input.name);
  if (!field) return;
  if (field.type === "choice") {
    state[current][field.name] = input.value;
    if (field.onPick) {
      field.onPick(input.value, state[current]);
      // Linked values changed: redraw the sliders, keep focus on the choice.
      renderTool(current, { animate: false });
      form.querySelector(`input[name="${field.name}"][value="${input.value}"]`)?.focus();
      return;
    }
  } else {
    const value = readInput(field, input);
    state[current][field.name] = value;
    const text = field.format(value);
    $(`#o-${field.name}`, form).textContent = text;
    input.setAttribute("aria-valuetext", text);
    setFill(input);
  }
  paint();
});
form.addEventListener("submit", (e) => e.preventDefault());

let resizeTimer = 0;
window.addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    if (lastResult?.visual?.chart) ui.visual.innerHTML = visualHTML(lastResult.visual, false);
  }, 150);
});

/* Tool tabs: arrow keys move between questions (roving tabindex). */

const asks = $("[data-asks]");
const tabs = $$("[role=tab]", asks);

function selectTab(tab, { focus = false } = {}) {
  tabs.forEach((t) => {
    const on = t === tab;
    t.setAttribute("aria-selected", String(on));
    t.tabIndex = on ? 0 : -1;
  });
  panel.setAttribute("aria-labelledby", tab.id);
  if (focus) tab.focus();
  tab.scrollIntoView({ block: "nearest", inline: "nearest", behavior: reduceMotion.matches ? "auto" : "smooth" });
  if (tab.dataset.tool !== current) renderTool(tab.dataset.tool);
}

asks.addEventListener("click", (e) => {
  const tab = e.target.closest("[role=tab]");
  if (tab) selectTab(tab);
});
asks.addEventListener("keydown", (e) => {
  const i = tabs.indexOf(document.activeElement);
  if (i < 0) return;
  const to = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
  if (to === undefined) return;
  e.preventDefault();
  selectTab(tabs[(to + tabs.length) % tabs.length], { focus: true });
});

$$("[data-open-tool]").forEach((link) =>
  link.addEventListener("click", (e) => {
    const tab = tabs.find((t) => t.dataset.tool === link.dataset.openTool);
    if (!tab) return;
    e.preventDefault();
    selectTab(tab);
    $("#desk").scrollIntoView({ behavior: reduceMotion.matches ? "auto" : "smooth" });
    history.replaceState(null, "", "#desk");
  }),
);

renderTool("sip", { animate: false });

/* App tour ----------------------------------------------------------------
   Desktop: the phone stays put while the steps scroll past it, and the
   screen follows the step in the middle of the window.
   Phones: swipe the phone; the step text and dots follow the screen. */

const steps = $$("[data-tour-steps] .step");
const screens = $("[data-screens]");
const dots = $$("[data-tour-dots] i");
const wide = window.matchMedia("(min-width: 900px)");
let activeStep = 0;

function setStep(i, { moveScreen = true } = {}) {
  activeStep = i;
  steps.forEach((s, n) => {
    s.classList.toggle("is-active", n === i);
    const button = $(".step__button", s);
    if (n === i) button.setAttribute("aria-current", "step");
    else button.removeAttribute("aria-current");
  });
  dots.forEach((d, n) => d.classList.toggle("is-on", n === i));
  if (moveScreen) {
    screens.scrollTo({ left: i * screens.clientWidth, behavior: reduceMotion.matches ? "auto" : "smooth" });
  }
}

const stepWatch = new IntersectionObserver(
  (entries) => {
    if (!wide.matches) return;
    entries.forEach((entry) => {
      if (entry.isIntersecting) setStep(steps.indexOf(entry.target));
    });
  },
  { rootMargin: "-45% 0px -45% 0px" },
);
steps.forEach((s) => stepWatch.observe(s));

let swipeTimer = 0;
screens.addEventListener("scroll", () => {
  if (wide.matches) return;
  clearTimeout(swipeTimer);
  swipeTimer = setTimeout(() => {
    const i = Math.round(screens.scrollLeft / screens.clientWidth);
    if (i !== activeStep) setStep(i, { moveScreen: false });
  }, 60);
}, { passive: true });

steps.forEach((s, i) =>
  $(".step__button", s).addEventListener("click", () => {
    if (wide.matches) s.scrollIntoView({ block: "center", behavior: reduceMotion.matches ? "auto" : "smooth" });
    setStep(i);
  }),
);

wide.addEventListener("change", () => setStep(activeStep));
window.addEventListener("resize", () => {
  screens.scrollLeft = activeStep * screens.clientWidth;
});
setStep(0, { moveScreen: false });

/* Phone dock: appears once the tools are behind you, hides at the download
   section so there is never two of the same button on screen. */

const dock = $("[data-dock]");
let pastDesk = false;
let atGet = false;
const syncDock = () => dock.classList.toggle("is-shown", pastDesk && !atGet);

new IntersectionObserver(([e]) => {
  pastDesk = !e.isIntersecting && e.boundingClientRect.top < 0;
  syncDock();
}).observe($("#desk"));

new IntersectionObserver(([e]) => {
  atGet = e.isIntersecting;
  syncDock();
}, { threshold: 0.2 }).observe($("#get-app"));

/* Reveal on scroll. Added from JavaScript so nothing is hidden without it. */

if (!reduceMotion.matches && "IntersectionObserver" in window) {
  const items = $$(".section-head, .flow li, .facts, .ledger, .faq, .get__copy, .review__cta");
  const reveal = new IntersectionObserver(
    (entries) =>
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        reveal.unobserve(entry.target);
      }),
    { rootMargin: "0px 0px -10% 0px" },
  );
  items.forEach((el, i) => {
    el.classList.add("reveal");
    if (el.matches(".flow li")) el.style.transitionDelay = `${(i % 3) * 90}ms`;
    reveal.observe(el);
  });
}
