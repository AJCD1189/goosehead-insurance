"use strict";
const $ = (s) => document.querySelector(s);
const root = $("#workspace");
const key = "aj.v1.goosehead-insurance";
const escapeHTML = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
let toast;
function notify(text) {
  $("#notice").textContent = text;
  clearTimeout(toast);
  toast = setTimeout(() => ($("#notice").textContent = ""), 3200);
}
function load(defaults) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? defaults;
  } catch {
    return defaults;
  }
}
function save(value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    notify("Browser storage is full or disabled. Changes are temporary.");
  }
}
const usd = (n) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD" });
const tabs = (items, active) =>
  items
    .map(
      (v, i) =>
        `<button type="button" data-tab="${i}" aria-pressed="${active === i}">${escapeHTML(v)}</button>`,
    )
    .join("");
function artwork(content, background = "var(--tint)") {
  return `<svg viewBox="0 0 360 240" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect width="360" height="240" fill="${background}"/>${content}</svg>`;
}

const services = [
  [
    "Home",
    "A house illustration introduces the home category.",
    "0",
    "0",
    "This panel demonstrates expandable content on a landing page.",
  ],
  [
    "Auto",
    "A compact card design for a vehicle category.",
    "0",
    "0",
    "This layout pairs a vehicle icon with a short description.",
  ],
  [
    "Renters",
    "A simplified room illustration for the renters category.",
    "0",
    "0",
    "This sample has no application or quote links.",
  ],
];
const finishes = ["Overview", "Navigation", "Details"];
const choiceLabel = "Viewing mode";
const measure = "concept";
const caption = "Illustrative content";

let { index, variant, qty } = load({ index: 0, variant: 0, qty: 1 });
function render() {
  const [title, details, price, duration, tip] = services[index];
  const color = ["#e28369", "#6c9c95", "#997bb6", "#ceb059"][variant % 4];
  const art = artwork(
    `<g stroke="#22252c" stroke-width="3" fill="${color}" stroke-linejoin="round">${index === 1 ? `<path d="M38 159l14-44 45-8 34-49h92l51 49 42 9 11 43v15H38z"/><path d="M113 107l27-38h76l40 38z" fill="#f8f8ef"/><path d="M174 67v42M86 128h169"/><circle cx="95" cy="170" r="27" fill="#282936"/><circle cx="270" cy="170" r="27" fill="#282936"/><circle cx="95" cy="170" r="11" fill="white"/><circle cx="270" cy="170" r="11" fill="white"/>` : index === 0 ? `<path d="M72 109l108-80 108 80v99H72z"/><path d="M50 121l130-99 130 99" fill="none" stroke-width="10"/><rect x="150" y="128" width="60" height="80" fill="#fff3cf"/><rect x="99" y="113" width="30" height="36" fill="white"/><rect x="230" y="113" width="30" height="36" fill="white"/>` : '<rect x="78" y="60" width="204" height="120" rx="25"/><rect x="54" y="110" width="252" height="77" rx="20"/><path d="M84 186v17m192-17v17M85 145h190"/>'}</g>`,
  );
  const sample = measure === "concept";
  const count = +price * qty;
  const summary =
    title +
    " / " +
    finishes[variant] +
    (sample ? "" : " / " + qty + " × " + usd(+price) + " = " + usd(count));
  root.innerHTML = `<div class="tools">${tabs(
    services.map((a) => a[0]),
    index,
  )}</div>
 <div class="split"><div class="stack">${art}<div class="eyebrow">${caption}</div><h2>${title}</h2><p>${details}</p><details><summary>More about this option</summary><p>${tip}</p></details></div>
 <div class="panel"><small>${sample ? "Concept explorer" : "Your selection"}</small><label>${choiceLabel}<select id="finish">${finishes.map((s, j) => `<option value="${j}" ${j === variant ? "selected" : ""}>${s}</option>`).join("")}</select></label>
 ${sample ? `<h3>${finishes[variant]}</h3><p>${["Scan the featured cards and compare the layout.", "Use the tabs to move between sections.", "Expand the details under the illustration."][variant]}</p>` : `<div class="row"><span>Quantity</span><div class="tools"><button id="minus" aria-label="Decrease" ${qty === 1 ? "disabled" : ""}>−</button><b>${qty}</b><button id="plus" aria-label="Increase" ${qty >= 8 ? "disabled" : ""}>+</button></div></div><div class="row"><span>Sample total</span><h3>${usd(count)}</h3></div><p>${duration * qty} ${measure} · ${finishes[variant]}</p>`}
 <button class="primary" id="pin">${sample ? "Preview selection" : "Save summary"}</button><div id="summary" role="status"></div></div></div>`;
  $("#finish").onchange = (e) => {
    variant = +e.target.value;
    update();
  };
  $("#pin").onclick = () => {
    const box = $("#summary");
    box.textContent = summary;
    if (!sample) {
      const a = document.createElement("a");
      a.href =
        "data:text/plain;charset=utf-8," +
        encodeURIComponent(
          document.title +
            "\n" +
            summary +
            "\nPortfolio demonstration only. No order submitted.",
        );
      a.download = key + ".txt";
      a.textContent = "Download summary";
      box.append(document.createElement("br"), a);
    }
  };
}
function update() {
  if (measure !== "concept") save({ index, variant, qty });
  render();
}
root.onclick = (e) => {
  const b = e.target;
  if (b.dataset.tab !== undefined) index = +b.dataset.tab;
  else if (b.id === "minus" || b.id === "plus") qty += b.id === "plus" ? 1 : -1;
  else return;
  update();
};
render();
