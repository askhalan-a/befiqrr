import {
  sipForTarget, inflate, sipPath, lumpsumPath, rupees, rupeesShort,
} from "./finance.js";
import { wireTabs } from "./site.js";

const root = document.querySelector("[data-planner]");
const $ = (sel) => root.querySelector(sel);
const forms = Object.fromEntries([...root.querySelectorAll("[data-form]")].map((f) => [f.dataset.form, f]));

const SVG_NS = "http://www.w3.org/2000/svg";
const PAD = { top: 12, right: 8, bottom: 26, left: 52 };

let mode = "sip";

const FORMATS = {
  money: (v) => rupeesShort(v),
  years: (v) => `${v} ${Number(v) === 1 ? "year" : "years"}`,
  pct: (v) => `${v}%`,
};

const digits = (input) => Number(input.value.replace(/\D/g, "")) || 0;
const groupIndian = (n) => (n ? n.toLocaleString("en-IN") : "");

// Typed rupee fields regroup as you type (25,00,000), keeping the caret at the end of the digits.
function wireMoneyInput(input) {
  input.addEventListener("input", () => {
    const fromEnd = input.value.length - input.selectionEnd;
    input.value = groupIndian(digits(input));
    const pos = Math.max(0, input.value.length - fromEnd);
    input.setSelectionRange(pos, pos);
  });
}

function svg(tag, attrs) {
  const el = document.createElementNS(SVG_NS, tag);
  Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
  return el;
}

// Round the axis maximum up to 1, 2 or 5 times a power of ten.
function niceMax(n) {
  if (n <= 0) return 1;
  const pow = 10 ** Math.floor(Math.log10(n));
  return [1, 2, 5, 10].map((m) => m * pow).find((v) => v >= n);
}

function drawChart(path) {
  const chart = $("[data-chart]");
  [...chart.querySelectorAll(":scope > :not(desc)")].forEach((el) => el.remove());

  // Draw in real pixels so axis labels stay legible at any width.
  const W = Math.max(280, Math.round(chart.getBoundingClientRect().width));
  const H = Math.round(Math.min(280, Math.max(200, W * 0.45)));
  chart.setAttribute("viewBox", `0 0 ${W} ${H}`);

  const years = path[path.length - 1].year;
  const max = niceMax(Math.max(...path.map((p) => Math.max(p.value, p.invested))));
  const x = (year) => PAD.left + (year / years) * (W - PAD.left - PAD.right);
  const y = (v) => H - PAD.bottom - (v / max) * (H - PAD.top - PAD.bottom);
  const line = (key) => path.map((p, i) => `${i ? "L" : "M"}${x(p.year).toFixed(1)} ${y(p[key]).toFixed(1)}`).join(" ");
  const area = (key) => `${line(key)} L${x(years)} ${y(0)} L${x(0)} ${y(0)} Z`;

  [0, 0.5, 1].forEach((f) => {
    chart.append(svg("line", { class: "chart__grid", x1: PAD.left, x2: W - PAD.right, y1: y(max * f), y2: y(max * f) }));
    const label = svg("text", { class: "chart__axis", x: PAD.left - 8, y: y(max * f) + 4, "text-anchor": "end" });
    label.textContent = f ? rupeesShort(max * f) : "0";
    chart.append(label);
  });

  [0, Math.round(years / 2), years].forEach((yr, i) => {
    const label = svg("text", { class: "chart__axis", x: x(yr), y: H - 6, "text-anchor": ["start", "middle", "end"][i] });
    label.textContent = yr ? `Year ${yr}` : "Today";
    chart.append(label);
  });

  chart.append(
    svg("path", { class: "chart__value", d: area("value") }),
    svg("path", { class: "chart__invested", d: area("invested") }),
    svg("path", { class: "chart__value-line", d: line("value") }),
    svg("path", { class: "chart__invested-line", d: line("invested") }),
  );
}

function render() {
  const form = forms[mode];
  form.querySelectorAll("[data-show]").forEach((out) => {
    out.textContent = FORMATS[out.dataset.format](form.elements[out.dataset.show].value);
  });

  const years = Number(form.elements.years.value);
  const rate = Number(form.elements.rate.value);
  let path;
  let big;
  let label;
  let a;
  let b;
  let labels = ["You put in", "Estimated growth"];

  if (mode === "sip") {
    const amount = Number(form.elements.amount.value);
    const step = Number(form.elements.step.value);
    path = sipPath(amount, rate, years, step);
    const end = path[path.length - 1];
    label = `${rupees(amount)} a month for ${FORMATS.years(years)}${step ? `, raised ${step}% a year,` : ""} could grow to about`;
    big = rupeesShort(end.value);
    [a, b] = [end.invested, end.value - end.invested];
  } else if (mode === "goal") {
    const cost = digits(form.elements.cost);
    const inflation = Number(form.elements.inflation.value);
    const future = inflate(cost, inflation, years);
    const monthly = Math.ceil(sipForTarget(future, rate, years) / 100) * 100;
    path = sipPath(monthly, rate, years);
    label = `To have ${rupeesShort(future)} in ${FORMATS.years(years)}, what ${rupeesShort(cost)} costs today, invest about`;
    big = `${rupees(monthly)}/mo`;
    labels = ["Goal in future prices", "You'd put in"];
    [a, b] = [future, monthly * years * 12];
  } else {
    const amount = digits(form.elements.amount);
    path = lumpsumPath(amount, rate, years);
    const end = path[path.length - 1];
    label = `${rupees(amount)} invested once and left for ${FORMATS.years(years)} could grow to about`;
    big = rupeesShort(end.value);
    [a, b] = [amount, end.value - amount];
  }

  $("[data-result-label]").textContent = label;
  $("[data-result-big]").textContent = big;
  $("[data-result-a-label]").textContent = labels[0];
  $("[data-result-b-label]").textContent = labels[1];
  $("[data-result-a]").textContent = rupeesShort(a);
  $("[data-result-b]").textContent = rupeesShort(b);

  const end = path[path.length - 1];
  $("[data-chart-desc]").textContent =
    `Chart: money put in rises to ${rupeesShort(end.invested)} and the estimated value to ${rupeesShort(end.value)} over ${FORMATS.years(years)}.`;
  drawChart(path);
}

Object.values(forms).forEach((form) => {
  form.addEventListener("input", render);
  form.addEventListener("submit", (e) => e.preventDefault());
  form.querySelectorAll('input[inputmode="numeric"]').forEach(wireMoneyInput);
});

const select = wireTabs($('[role="tablist"]'), (tab) => {
  mode = tab.dataset.mode;
  Object.entries(forms).forEach(([key, form]) => { form.hidden = key !== mode; });
  history.replaceState(null, "", mode === "sip" ? location.pathname : `#${mode}`);
  render();
});

let lastWidth = 0;
new ResizeObserver(([entry]) => {
  const width = Math.round(entry.contentRect.width);
  if (width !== lastWidth) {
    lastWidth = width;
    render();
  }
}).observe($("[data-chart]"));

const fromHash =root.querySelector(`[data-mode="${location.hash.slice(1)}"]`);
if (fromHash) select(fromHash, false);
else render();
