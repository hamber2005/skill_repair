const panes = [...document.querySelectorAll('[data-pane]')];
const tabs = [...document.querySelectorAll('.tabs a')];
const search = document.querySelector('#paper-search');
const results = document.querySelector('#search-results');
const cards = [...document.querySelectorAll('[data-paper]')];
const languages = [...document.querySelectorAll('[data-set-lang]')];

function route() {
  const target = document.getElementById(location.hash.slice(1)) || panes[0];
  const active = target.closest('[data-pane]') || panes[0];
  for (const pane of panes) pane.hidden = pane !== active;
  for (const tab of tabs) {
    if (tab.hash !== '#' + active.id) {
      tab.removeAttribute('aria-current');
      continue;
    }
    tab.setAttribute('aria-current', 'page');
    const bar = tab.parentElement;
    const item = tab.getBoundingClientRect();
    const viewport = bar.getBoundingClientRect();
    if (item.left < viewport.left || item.right > viewport.right) {
      bar.scrollLeft += item.left - viewport.left - 10;
    }
  }
  if (target.matches('details')) target.open = true;
  if (target === active) window.scrollTo(0, 0);
  else requestAnimationFrame(() => target.scrollIntoView({block: 'start'}));
}

function setLanguage(lang) {
  document.querySelector('.prose').classList.toggle('is-bilingual', lang === 'both');
  for (const button of languages) button.setAttribute('aria-pressed', String(button.dataset.setLang === lang));
  for (const block of document.querySelectorAll('[data-prose-lang]')) {
    block.hidden = lang !== 'both' && block.dataset.proseLang !== lang;
  }
}
for (const button of languages) button.addEventListener('click', () => setLanguage(button.dataset.setLang));

function updateSearch() {
  const query = search.value.trim().toLocaleLowerCase();
  results.replaceChildren();
  results.hidden = !query;
  search.setAttribute('aria-expanded', String(!!query));
  if (!query) return;
  const matches = cards.filter(card => card.dataset.paper.toLocaleLowerCase().includes(query)).slice(0, 12);
  for (const card of matches) {
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.href = '#' + card.id;
    link.textContent = card.querySelector('.card-name').textContent;
    const title = document.createElement('span');
    title.className = 'search-title';
    title.textContent = card.querySelector('.paper-title').textContent;
    link.append(title);
    item.append(link);
    results.append(item);
  }
  if (!matches.length) {
    const item = document.createElement('li');
    const empty = document.createElement('p');
    empty.textContent = '没有匹配的论文';
    item.append(empty);
    results.append(item);
  }
}

function closeSearch() {
  results.hidden = true;
  search.setAttribute('aria-expanded', 'false');
}

search.addEventListener('input', updateSearch);
search.addEventListener('focus', updateSearch);
search.form.addEventListener('submit', event => {
  event.preventDefault();
  const first = results.querySelector('a');
  if (first) first.click();
});
search.addEventListener('keydown', event => {
  if (event.key === 'Escape') closeSearch();
  if (event.key === 'ArrowDown' && !results.hidden) results.querySelector('a')?.focus();
});
document.addEventListener('click', event => {
  if (!event.target.closest('.search')) closeSearch();
});
results.addEventListener('click', event => {
  const link = event.target.closest('a');
  if (link) {closeSearch(); if (link.hash === location.hash) route();}
});
const filter = document.querySelector('#audit-type');
filter.addEventListener('change', () => {
  let shown = 0;
  for (const row of document.querySelectorAll('[data-usage]')) {
    row.hidden = filter.value !== 'all' && row.dataset.usage !== filter.value;
    if (!row.hidden) shown++;
  }
  document.querySelector('#audit-shown').textContent = '显示 ' + shown + ' 篇';
});
window.addEventListener('hashchange', route);
setLanguage('both');
route();
