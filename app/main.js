// Deal Lantern wiring: reads the state from the controls (and from the URL, so a
// filtered view can be linked or screenshotted), renders the board, and routes
// #/deal/<id> to the detail view. The whole site runs from its own files only.

import { deals, CATEGORIES, STORES, CHECKED_LABEL } from './data.js';
import { applyState, boardStats } from './filters.js';
import { cardHtml, statsHtml, detailHtml, esc } from './render.js';

const $ = (id) => document.getElementById(id);
const board = $('board');
const detail = $('detail');
const empty = $('empty');
const resultLine = $('result-line');

const state = { q: '', store: '', category: '', minDiscount: 0, signal: '', sort: 'discount' };

function readUrlIntoState() {
  const params = new URLSearchParams(location.search);
  if (params.get('q')) state.q = params.get('q');
  if (params.get('store') && STORES.includes(params.get('store'))) state.store = params.get('store');
  if (params.get('cat') && CATEGORIES.includes(params.get('cat'))) state.category = params.get('cat');
  if (params.get('min') && !Number.isNaN(Number(params.get('min')))) state.minDiscount = Number(params.get('min'));
  if (params.get('signal')) state.signal = params.get('signal');
  if (params.get('sort')) state.sort = params.get('sort');
}

function syncControls() {
  $('search').value = state.q;
  $('store-filter').value = state.store;
  $('discount-filter').value = String(state.minDiscount);
  $('signal-filter').value = state.signal;
  $('sort').value = state.sort;
  for (const chip of document.querySelectorAll('#category-chips .chip')) {
    chip.setAttribute('aria-pressed', String(chip.dataset.category === state.category));
  }
}

function buildControls() {
  const storeSelect = $('store-filter');
  storeSelect.innerHTML = '<option value="">All stores</option>' + STORES.map((s) => `<option value="${esc(s)}">${esc(s)}</option>`).join('');
  const chips = $('category-chips');
  chips.innerHTML = `<button type="button" class="chip" data-category="" aria-pressed="true">All categories</button>` +
    CATEGORIES.map((c) => `<button type="button" class="chip" data-category="${esc(c)}" aria-pressed="false">${esc(c)}</button>`).join('');
  chips.addEventListener('click', (event) => {
    const chip = event.target.closest('.chip');
    if (!chip) return;
    state.category = chip.dataset.category;
    renderBoard();
  });
}

function currentDealId() {
  if (location.hash.startsWith('#/deal/')) return location.hash.slice(7);
  return new URLSearchParams(location.search).get('deal') || '';
}

function renderBoard() {
  const shown = applyState(deals, state);
  syncControls();
  board.innerHTML = shown.map((deal) => cardHtml(deals, deal)).join('');
  const bits = [`${shown.length} of ${deals.length} deals`];
  if (state.category) bits.push(`in ${state.category}`);
  if (state.store) bits.push(`at ${state.store}`);
  if (state.minDiscount) bits.push(`${state.minDiscount}% off or more`);
  if (state.q) bits.push(`matching “${state.q}”`);
  resultLine.textContent = bits.join(' · ') + `. Prices checked ${CHECKED_LABEL}.`;
  const dealId = currentDealId();
  board.hidden = Boolean(dealId);
  empty.hidden = Boolean(dealId) || shown.length > 0;
  if (dealId) showDetail(dealId);
  else detail.hidden = true;
}

function showDetail(id) {
  const deal = deals.find((d) => d.id === id);
  if (!deal) { detail.hidden = true; return; }
  detail.innerHTML = detailHtml(deals, deal);
  detail.hidden = false;
  $('back-btn').addEventListener('click', () => {
    history.replaceState(null, '', location.pathname + '#/');
    renderBoard();
  });
  window.scrollTo(0, 0);
}

function bindControls() {
  $('search').addEventListener('input', (event) => { state.q = event.target.value; renderBoard(); });
  $('store-filter').addEventListener('change', (event) => { state.store = event.target.value; renderBoard(); });
  $('discount-filter').addEventListener('change', (event) => { state.minDiscount = Number(event.target.value); renderBoard(); });
  $('signal-filter').addEventListener('change', (event) => { state.signal = event.target.value; renderBoard(); });
  $('sort').addEventListener('change', (event) => { state.sort = event.target.value; renderBoard(); });
  window.addEventListener('hashchange', renderBoard);
}

$('stats').innerHTML = statsHtml(boardStats(deals));
buildControls();
readUrlIntoState();
bindControls();
renderBoard();
