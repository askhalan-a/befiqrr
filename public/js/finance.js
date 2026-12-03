// Mutual fund maths used by the calculators. Monthly compounding, with SIP
// instalments paid at the start of each month (the convention most Indian
// fund house calculators use).

const monthlyRate = (annualPct) => annualPct / 100 / 12;

export function sipValue(monthly, annualPct, years) {
  const i = monthlyRate(annualPct);
  const n = Math.round(years * 12);
  if (i === 0) return monthly * n;
  return monthly * ((Math.pow(1 + i, n) - 1) / i) * (1 + i);
}

export function lumpsumValue(amount, annualPct, years) {
  return amount * Math.pow(1 + annualPct / 100, years);
}

// Monthly SIP needed to reach `target` in `years`.
export function sipForTarget(target, annualPct, years) {
  return target / sipValue(1, annualPct, years);
}

export function inflate(todayCost, inflationPct, years) {
  return todayCost * Math.pow(1 + inflationPct / 100, years);
}

// Year-by-year path for the chart. A step-up raises the SIP once a year.
export function sipPath(monthly, annualPct, years, stepUpPct = 0) {
  const i = monthlyRate(annualPct);
  const path = [{ year: 0, invested: 0, value: 0 }];
  let value = 0;
  let invested = 0;
  let sip = monthly;
  for (let y = 1; y <= years; y += 1) {
    for (let m = 0; m < 12; m += 1) {
      value = (value + sip) * (1 + i);
      invested += sip;
    }
    path.push({ year: y, invested, value });
    sip *= 1 + stepUpPct / 100;
  }
  return path;
}

export function lumpsumPath(amount, annualPct, years) {
  return Array.from({ length: years + 1 }, (_, year) => ({
    year,
    invested: amount,
    value: lumpsumValue(amount, annualPct, year),
  }));
}

const fullFormat = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export const rupees = (n) => fullFormat.format(Math.round(n));

// Lakh and crore, the way people say amounts out loud in India.
export function rupeesShort(n) {
  const trim = (x) => x.toFixed(x < 10 ? 2 : 1).replace(/\.?0+$/, "");
  if (n >= 1e7) return `₹${trim(n / 1e7)} Cr`;
  if (n >= 1e5) return `₹${trim(n / 1e5)} L`;
  return rupees(n);
}

// Corpus needed at retirement to pay today's monthly expense, rising with
// inflation, from retirement until `lifeTo`. The corpus keeps earning
// `postPct` a year while it is being drawn down.
export function retirementCorpus({ age, retireAt, lifeTo = 85, monthlyToday, inflationPct, postPct = 7 }) {
  const firstMonth = inflate(monthlyToday, inflationPct, retireAt - age);
  const months = Math.max(0, (lifeTo - retireAt) * 12);
  const real = Math.pow((1 + postPct / 100) / (1 + inflationPct / 100), 1 / 12) - 1;
  const corpus = Math.abs(real) < 1e-9
    ? firstMonth * months
    : firstMonth * ((1 - Math.pow(1 + real, -months)) / real) * (1 + real);
  return { corpus, firstMonth, months };
}

// Systematic withdrawal: take `monthly` out at the start of each month, the
// rest grows. Returns how many months it lasts (capped) and a yearly path.
export function swpRun(corpus, monthly, annualPct, capMonths = 600) {
  const i = monthlyRate(annualPct);
  let balance = corpus;
  let months = 0;
  let withdrawn = 0;
  const path = [{ year: 0, value: corpus, withdrawn: 0 }];
  while (months < capMonths) {
    if (balance < monthly) {
      withdrawn += Math.max(0, balance);
      balance = 0;
      break;
    }
    balance = (balance - monthly) * (1 + i);
    withdrawn += monthly;
    months += 1;
    if (months % 12 === 0) path.push({ year: months / 12, value: balance, withdrawn });
  }
  if (months % 12 !== 0 || balance === 0) path.push({ year: Math.ceil(months / 12) || 1, value: balance, withdrawn });
  return { months, lasts: months >= capMonths, balance, withdrawn, path };
}
