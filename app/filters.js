// Filtering and sorting for the deal board. Pure functions over the deals list:
// given a state { q, store, category, minDiscount, signal, sort } they return the
// deals to show, in display order. Nothing here touches the DOM.

export function discountPct(deal) {
  if (!deal.was || deal.was <= 0) return 0;
  return Math.round((1 - deal.price / deal.was) * 100);
}

export function saving(deal) {
  return Math.round((deal.was - deal.price) * 100) / 100;
}

export function filterDeals(deals, state) {
  const q = (state.q || '').trim().toLowerCase();
  return deals.filter((deal) => {
    if (state.store && deal.store !== state.store) return false;
    if (state.category && deal.category !== state.category) return false;
    if (state.signal && deal.signal !== state.signal) return false;
    if (discountPct(deal) < (state.minDiscount || 0)) return false;
    if (q) {
      const hay = `${deal.title} ${deal.store} ${deal.category} ${deal.note} ${deal.source}`.toLowerCase();
      if (!q.split(/\s+/).every((word) => hay.includes(word))) return false;
    }
    return true;
  });
}

export function sortDeals(deals, sort) {
  const copy = [...deals];
  if (sort === 'saving') copy.sort((a, b) => saving(b) - saving(a));
  else if (sort === 'price-asc') copy.sort((a, b) => a.price - b.price);
  else if (sort === 'price-desc') copy.sort((a, b) => b.price - a.price);
  else copy.sort((a, b) => discountPct(b) - discountPct(a) || saving(b) - saving(a));
  return copy;
}

export function applyState(deals, state) {
  return sortDeals(filterDeals(deals, state), state.sort || 'discount');
}

// Same product at other stores, cheapest first — for the "also at" comparison.
export function compareAcrossStores(deals, deal) {
  return deals
    .filter((other) => other.group === deal.group && other.id !== deal.id)
    .sort((a, b) => a.price - b.price);
}

// Board-wide numbers for the stats strip.
export function boardStats(deals) {
  const stores = new Set(deals.map((d) => d.store)).size;
  const best = Math.max(...deals.map(discountPct));
  const totalSaving = deals.reduce((sum, d) => sum + saving(d), 0);
  const newLows = deals.filter((d) => d.signal === 'new-low').length;
  return { count: deals.length, stores, best, totalSaving, newLows };
}
