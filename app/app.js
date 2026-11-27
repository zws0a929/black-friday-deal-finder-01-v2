// Page wiring: builds the filter controls, renders the deal cards, and
// keeps the stats bar in step with what is shown. The deal data lives in
// deals.js, the filter rules in filters.js, and the formatting in
// format.js; this file only touches the DOM.

import { DEALS } from "./deals.js";
import { applyFilters, applySort, distinctValues } from "./filters.js";
import { checkedLabel, discountPct, money, saved } from "./format.js";

const grid = document.getElementById("deal-grid");
const countLine = document.getElementById("result-count");
const statDeals = document.getElementById("stat-deals");
const statDiscount = document.getElementById("stat-discount");
const statSaved = document.getElementById("stat-saved");
const searchBox = document.getElementById("search");
const categorySelect = document.getElementById("category");
const storeSelect = document.getElementById("store");
const discountSelect = document.getElementById("discount");
const sortSelect = document.getElementById("sort");
const resetButton = document.getElementById("reset-filters");
const emptyNote = document.getElementById("empty-note");

// Fill a <select> with an "All" option plus one option per value.
function fillSelect(select, values) {
  for (const value of values) {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = value;
    select.appendChild(option);
  }
}

fillSelect(categorySelect, distinctValues(DEALS, "category"));
fillSelect(storeSelect, distinctValues(DEALS, "store"));

// Shareable views: a link can carry the filters, e.g.
// ?q=airpods, ?category=TV, ?store=Best+Buy, ?discount=50, ?sort=savings.
// Unknown values fall back to the defaults.
const params = new URLSearchParams(location.search);
if (params.get("q")) searchBox.value = params.get("q");
if (params.get("category") && [...categorySelect.options].some((o) => o.value === params.get("category"))) {
  categorySelect.value = params.get("category");
}
if (params.get("store") && [...storeSelect.options].some((o) => o.value === params.get("store"))) {
  storeSelect.value = params.get("store");
}
if (["0", "25", "40", "50"].includes(params.get("discount"))) {
  discountSelect.value = params.get("discount");
}
if (["discount", "savings", "price-low", "price-high"].includes(params.get("sort"))) {
  sortSelect.value = params.get("sort");
}

function currentFilters() {
  return {
    query: searchBox.value,
    category: categorySelect.value,
    store: storeSelect.value,
    minDiscount: Number(discountSelect.value),
  };
}

// One card per deal: name, store, sale price, usual price, discount,
// store link, check time, source, and the honest-deal signal.
function cardFor(deal) {
  const card = document.createElement("article");
  card.className = "card";

  const signal = document.createElement("span");
  signal.className = "signal signal-" + deal.signal.replace(" ", "-");
  signal.textContent = deal.signal === "new low" ? "New low" : deal.signal === "strong price" ? "Strong price" : "Routine deal";

  const pct = document.createElement("span");
  pct.className = "pct";
  pct.textContent = "-" + discountPct(deal) + "%";

  const top = document.createElement("div");
  top.className = "card-top";
  top.append(signal, pct);

  const name = document.createElement("h3");
  name.textContent = deal.name;

  const meta = document.createElement("p");
  meta.className = "meta";
  meta.textContent = deal.store + " · " + deal.category;

  const priceRow = document.createElement("p");
  priceRow.className = "prices";
  const sale = document.createElement("span");
  sale.className = "sale";
  sale.textContent = money(deal.sale);
  const was = document.createElement("s");
  was.className = "was";
  was.textContent = money(deal.was);
  const save = document.createElement("span");
  save.className = "save";
  save.textContent = "Save " + money(saved(deal));
  priceRow.append(sale, was, save);

  const note = document.createElement("p");
  note.className = "note";
  note.textContent = deal.note;

  const facts = document.createElement("p");
  facts.className = "facts";
  facts.textContent =
    "Checked " + checkedLabel(deal.checked) + " · Source: " + deal.source;

  const link = document.createElement("a");
  link.className = "store-link";
  link.href = deal.url;
  link.target = "_blank";
  link.rel = "noopener";
  link.textContent = "See it at " + deal.store + " →";

  card.append(top, name, meta, priceRow, note, facts, link);
  return card;
}

function render() {
  const filtered = applyFilters(DEALS, currentFilters());
  const shown = applySort(filtered, sortSelect.value);

  grid.replaceChildren(...shown.map(cardFor));
  emptyNote.hidden = shown.length > 0;
  countLine.textContent =
    "Showing " +
    shown.length +
    " of " +
    DEALS.length +
    " deals" +
    (shown.length === DEALS.length && sortSelect.value === "discount"
      ? ", best deals first"
      : "");

  const totalDiscount = DEALS.reduce((sum, d) => sum + discountPct(d), 0);
  const totalSaved = DEALS.reduce((sum, d) => sum + saved(d), 0);
  statDeals.textContent = String(DEALS.length);
  statDiscount.textContent =
    Math.round(totalDiscount / DEALS.length) + "%";
  statSaved.textContent = money(totalSaved);
}

function resetFilters() {
  searchBox.value = "";
  categorySelect.value = "All";
  storeSelect.value = "All";
  discountSelect.value = "0";
  sortSelect.value = "discount";
  render();
}

for (const control of [searchBox, categorySelect, storeSelect, discountSelect, sortSelect]) {
  control.addEventListener("input", render);
}
resetButton.addEventListener("click", resetFilters);

render();
