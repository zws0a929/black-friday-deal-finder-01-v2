// Small formatting helpers for prices and discounts. Kept apart from the
// deal data and the page rendering so each file has one job.

export function money(value) {
  return "$" + value.toFixed(2).replace(/\.00$/, "");
}

export function discountPct(deal) {
  return Math.round((1 - deal.sale / deal.was) * 100);
}

export function saved(deal) {
  return deal.was - deal.sale;
}

// A short, human-readable form of the ISO check time, e.g. "Nov 27, 07:30 UTC".
export function checkedLabel(iso) {
  const d = new Date(iso);
  const months = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ];
  const pad = (n) => String(n).padStart(2, "0");
  return (
    months[d.getUTCMonth()] +
    " " +
    d.getUTCDate() +
    ", " +
    pad(d.getUTCHours()) +
    ":" +
    pad(d.getUTCMinutes()) +
    " UTC"
  );
}
