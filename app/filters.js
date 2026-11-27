// Filtering and sorting for the deal list. Pure functions over the deal
// array: no DOM access here, so the rules are easy to check on their own.

import { discountPct } from "./format.js";

// Keep a deal only when it matches every active filter. Empty filter
// values mean "no restriction". The search text matches the product name,
// the store, or the category.
export function applyFilters(deals, filters) {
  const query = filters.query.trim().toLowerCase();
  return deals.filter((deal) => {
    if (filters.category !== "All" && deal.category !== filters.category) {
      return false;
    }
    if (filters.store !== "All" && deal.store !== filters.store) {
      return false;
    }
    if (filters.minDiscount > 0 && discountPct(deal) < filters.minDiscount) {
      return false;
    }
    if (
      query &&
      !(
        deal.name.toLowerCase().includes(query) ||
        deal.store.toLowerCase().includes(query) ||
        deal.category.toLowerCase().includes(query)
      )
    ) {
      return false;
    }
    return true;
  });
}

// Sort orders the page offers. "best" puts the biggest discounts first,
// which is the default view: the best deals are the first thing a shopper
// sees.
export function applySort(deals, sort) {
  const list = [...deals];
  if (sort === "discount") {
    list.sort((a, b) => discountPct(b) - discountPct(a));
  } else if (sort === "price-low") {
    list.sort((a, b) => a.sale - b.sale);
  } else if (sort === "price-high") {
    list.sort((a, b) => b.sale - a.sale);
  } else if (sort === "savings") {
    list.sort((a, b) => b.was - b.sale - (a.was - a.sale));
  }
  return list;
}

// Distinct values for the filter dropdowns, in the order they first appear.
export function distinctValues(deals, key) {
  const seen = [];
  for (const deal of deals) {
    if (!seen.includes(deal[key])) seen.push(deal[key]);
  }
  return seen;
}
