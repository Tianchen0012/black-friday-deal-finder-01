// Rendering: turns deals into HTML strings for the board, the stats strip and the
// detail view. All text that comes from the data is escaped before it is inserted,
// so a deal's title or note can never break the page. No network calls here.

import { SIGNALS } from './data.js';
import { discountPct, saving, compareAcrossStores } from './filters.js';

export function esc(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function money(n) {
  return '$' + n.toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 });
}

function signalBadge(deal) {
  const info = SIGNALS[deal.signal];
  return `<span class="signal ${esc(deal.signal)}" title="${esc(info.hint)}">${esc(info.label)}</span>`;
}

function compareLine(deals, deal) {
  const others = compareAcrossStores(deals, deal);
  if (!others.length) return '';
  const cheaper = others.filter((o) => o.price < deal.price);
  if (cheaper.length) {
    const best = cheaper[0];
    return `<p class="compare">Cheaper elsewhere: <strong>${esc(best.store)} has it for ${money(best.price)}</strong> — ${money(deal.price - best.price)} less.</p>`;
  }
  const cheapestOther = others[0];
  return `<p class="compare">Also at ${esc(cheapestOther.store)} for ${money(cheapestOther.price)} — this is the cheapest we found.</p>`;
}

export function cardHtml(deals, deal) {
  return `<article class="card">
    <div class="card-top"><span class="store">${esc(deal.store)}</span><span class="category">${esc(deal.category)}</span></div>
    <h3><a href="#/deal/${esc(deal.id)}">${esc(deal.title)}</a></h3>
    <div class="prices"><span class="now">${money(deal.price)}</span><span class="was">${money(deal.was)}</span><span class="off">${discountPct(deal)}% off</span></div>
    <p class="save">You save ${money(saving(deal))}</p>
    ${signalBadge(deal)}
    <p class="note">${esc(deal.note)}</p>
    ${compareLine(deals, deal)}
    <p class="meta">Checked Fri 27 Nov 2026, 17:50 UTC &middot; Source: ${esc(deal.source)}</p>
    <div class="card-actions">
      <a class="btn btn-primary" href="${esc(deal.url)}" target="_blank" rel="noopener">View at ${esc(deal.store)} &nearr;</a>
      <a class="btn btn-ghost" href="#/deal/${esc(deal.id)}">Details</a>
    </div>
  </article>`;
}

export function statsHtml(stats) {
  return `<div class="stat"><b>${stats.count}</b><span>verified deals</span></div>
    <div class="stat"><b>${stats.stores}</b><span>stores checked</span></div>
    <div class="stat"><b>${stats.newLows}</b><span>at a new low price</span></div>
    <div class="stat"><b>up to ${stats.best}% off</b><span>deepest discount on the board</span></div>`;
}

export function detailHtml(deals, deal) {
  const others = compareAcrossStores(deals, deal);
  const rows = [deal, ...others]
    .sort((a, b) => a.price - b.price)
    .map((d) => `<tr${d.id === deal.id ? ' class="best"' : ''}><td>${esc(d.store)}</td><td>${money(d.price)}</td><td>${money(d.was)}</td><td>${discountPct(d)}% off</td><td><a href="${esc(d.url)}" target="_blank" rel="noopener">Open &nearr;</a></td></tr>`)
    .join('');
  return `<button class="back" id="back-btn">&larr; Back to all deals</button>
    <h2>${esc(deal.title)}</h2>
    <p><span class="store">${esc(deal.store)}</span> &middot; ${esc(deal.category)} &middot; ${signalBadge(deal)}</p>
    <div class="prices"><span class="now">${money(deal.price)}</span><span class="was">${money(deal.was)}</span><span class="off">${discountPct(deal)}% off</span></div>
    <p class="save">You save ${money(saving(deal))}</p>
    <p class="note">${esc(deal.note)}</p>
    <p class="meta">Checked Fri 27 Nov 2026, 17:50 UTC &middot; Source: ${esc(deal.source)}</p>
    <div class="card-actions" style="max-width:340px">
      <a class="btn btn-primary" href="${esc(deal.url)}" target="_blank" rel="noopener">View at ${esc(deal.store)} &nearr;</a>
    </div>
    ${others.length ? `<h3>Same product at other stores</h3>
    <table><thead><tr><th>Store</th><th>Sale</th><th>Usual</th><th>Discount</th><th>Link</th></tr></thead><tbody>${rows}</tbody></table>
    <p class="meta">Highlighted row is the deal you opened. Prices were all checked on 27 Nov 2026.</p>` : `<p class="meta">We found this product at one store only.</p>`}`;
}
