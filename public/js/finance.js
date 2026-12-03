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
