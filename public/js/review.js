const form = document.querySelector("[data-review-form]");
const done = document.querySelector("[data-review-done]");

const RULES = {
  name: (v) => (v.trim().length < 2 ? "Tell us what to call you." : ""),
  phone: (v) => (/^[6-9]\d{9}$/.test(v) ? "" : "Enter a 10-digit Indian mobile number."),
  email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? "" : "Enter an email address like name@example.com."),
  consent: (_, el) => (el.checked ? "" : "We need your OK before we can call you."),
  cas: (_, el) => {
    const file = el.files[0];
    if (!file) return "";
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) return "That isn't a PDF. CAS statements arrive as PDFs.";
    if (file.size > 10 * 1024 * 1024) return "That file is over 10 MB. A CAS statement is usually far smaller.";
    return "";
  },
};

function check(el) {
  const message = RULES[el.name]?.(el.value, el) ?? "";
  const error = document.getElementById(el.getAttribute("aria-describedby"));
  el.setAttribute("aria-invalid", String(Boolean(message)));
  if (error) error.textContent = message;
  return !message;
}

if (form) {
  const fields = Object.keys(RULES).map((name) => form.elements[name]);

  // Validate on leave, then live once a field has shown an error.
  fields.forEach((el) => {
    el.addEventListener("blur", () => check(el));
    el.addEventListener("input", () => { if (el.getAttribute("aria-invalid") === "true") check(el); });
    el.addEventListener("change", () => check(el));
  });

  form.phone.addEventListener("input", () => {
    form.phone.value = form.phone.value.replace(/\D/g, "").slice(0, 10);
  });

  const drop = form.querySelector("[data-drop]");
  const fileName = form.querySelector("[data-drop-file]");
  form.cas.addEventListener("change", () => {
    fileName.textContent = form.cas.files[0]?.name ?? "";
  });
  ["dragenter", "dragover"].forEach((type) => drop.addEventListener(type, () => drop.classList.add("is-over")));
  ["dragleave", "drop"].forEach((type) => drop.addEventListener(type, () => drop.classList.remove("is-over")));

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const invalid = fields.filter((el) => !check(el));
    if (invalid.length) {
      invalid[0].focus();
      return;
    }
    done.querySelector("[data-review-name]").textContent = form.elements.name.value.trim().split(/\s+/)[0];
    form.hidden = true;
    done.hidden = false;
    done.focus();
  });
}
