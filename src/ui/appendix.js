import { CATEGORIES, CATEGORY_ORDER, ITEMS, STRATEGY } from '../data/items.js';
import { SOURCES } from '../data/stops.js';

const kind = (code) => (code === 'D' ? 'deleted' : STRATEGY[code].group === 'conservation' ? 'kept' : 'replaced');
const codeTag = (code) => `<div class="code code-${kind(code)}">${STRATEGY[code].name}</div>`;

// The full Table A1 of the paper, for questions after the talk.
export function createAppendix(dialog) {
  const filters = dialog.querySelector('#appendix-filters');
  const body = dialog.querySelector('#appendix-body');
  const state = { cat: 'all', differOnly: false };

  function render() {
    const rows = ITEMS.filter((i) => state.cat === 'all' || i.cat === state.cat).filter(
      (i) => !state.differOnly || i.spooner.code !== i.bashiri.code,
    );

    filters.innerHTML = `
      <button type="button" data-cat="all" aria-pressed="${state.cat === 'all'}">All categories</button>
      ${CATEGORY_ORDER.map(
        (c) => `<button type="button" data-cat="${c}" aria-pressed="${state.cat === c}">${CATEGORIES[c].short}</button>`,
      ).join('')}
      <span class="gap"></span>
      <button type="button" data-differ aria-pressed="${state.differOnly}">Only where the strategies differ</button>
      <output>${rows.length} of ${ITEMS.length} items</output>`;

    body.innerHTML = `
      <table class="items">
        <thead>
          <tr><th scope="col">No.</th><th scope="col">Source text</th><th scope="col">Category</th><th scope="col">Spooner (1979)</th><th scope="col">Bashiri (1995)</th></tr>
        </thead>
        <tbody>
          ${rows
            .map(
              (i) => `
            <tr>
              <td>${i.no}</td>
              <td class="src"><span class="fa" lang="fa" dir="rtl">${i.fa}</span><span class="pg">p.&nbsp;${i.page}</span></td>
              <td class="cat-cell">${CATEGORIES[i.cat].short}</td>
              <td>${i.spooner.text}<span class="pg">p.&nbsp;${i.spooner.page}</span>${codeTag(i.spooner.code)}</td>
              <td>${i.bashiri.text}${codeTag(i.bashiri.code)}</td>
            </tr>`,
            )
            .join('')}
        </tbody>
      </table>
      <div class="sources">
        <h3>Works cited in the paper</h3>
        <ul>${SOURCES.map((s) => `<li>${s}</li>`).join('')}</ul>
        <p class="fine">Bashiri’s text has no page numbers. Each item is counted once, at its first occurrence.</p>
      </div>`;
  }

  filters.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.dataset.cat) state.cat = button.dataset.cat;
    if ('differ' in button.dataset) state.differOnly = !state.differOnly;
    render();
    const again = button.dataset.cat
      ? filters.querySelector(`[data-cat="${state.cat}"]`)
      : filters.querySelector('[data-differ]');
    if (again) again.focus();
  });

  dialog.querySelector('#appendix-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });

  return {
    open() {
      render();
      if (!dialog.open) dialog.showModal();
    },
    close() {
      if (dialog.open) dialog.close();
    },
    toggle() {
      if (dialog.open) dialog.close();
      else this.open();
    },
    get isOpen() {
      return dialog.open;
    },
  };
}
