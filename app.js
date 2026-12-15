import { makeLine, parseLinks, slug } from './links.js';

// Cores das abas, na ordem em que as categorias aparecem no links.csv.
const COLORS = ['#ff7a50', '#ffc02e', '#8fb4ff', '#ff9ecb', '#62cf9b', '#c9a6ff', '#f2e24b', '#7fd6e8'];

const REPO = 'caetanosevilla/gaveta';

const $ = s => document.querySelector(s);
const nav = $('nav'), grid = $('#grade'), empty = $('#vazio'), search = $('#busca');
const fold = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

function el(tag, props = {}, ...kids) {
  const n = Object.assign(document.createElement(tag), props);
  n.append(...kids);
  return n;
}

function card(l) {
  const photo = el('div', { className: 'foto' }, el('b', { textContent: l.name, ariaHidden: 'true' }));
  const img = el('img', { alt: '', loading: 'lazy', width: 960, height: 600 });
  img.onerror = () => img.remove(); // sem miniatura, fica o nome
  img.src = l.thumb;
  photo.append(img);
  return el('li', {}, el('a', { href: l.url, target: '_blank', rel: 'noopener' },
    photo, el('strong', { textContent: l.name }), el('small', { textContent: l.domain }), el('p', { textContent: l.context })));
}

try {
  const res = await fetch('links.csv', { cache: 'no-cache' });
  if (!res.ok) throw new Error(res.status);
  const links = parseLinks(await res.text());
  const cats = [...new Set(links.map(l => l.category))];
  const tabs = [{ id: '', name: 'Tudo', color: '#ffffff', n: links.length },
    ...cats.map((name, i) => ({ id: slug(name), name, color: COLORS[i % COLORS.length], n: links.filter(l => l.category === name).length }))];

  for (const t of tabs) {
    const a = el('a', { href: '#' + t.id }, t.name, el('span', { textContent: t.n }));
    a.style.setProperty('--c', t.color);
    nav.append(t.a = a);
  }

  let shown = [];
  function render() {
    const q = fold(search.value.trim());
    // A busca vale para todas as categorias; ao limpar, volta para a aba em que estava.
    const tab = (!q && tabs.find(t => t.id === location.hash.slice(1))) || tabs[0];
    for (const t of tabs) t === tab ? t.a.setAttribute('aria-current', 'page') : t.a.removeAttribute('aria-current');
    document.documentElement.style.setProperty('--tab', tab.color);
    shown = links.filter(l => (tab.id === '' || l.category === tab.name) && fold(`${l.name} ${l.domain} ${l.category} ${l.context}`).includes(q));
    grid.replaceChildren(...shown.map(card));
    empty.hidden = shown.length > 0;
    empty.textContent = shown.length ? '' : `Nada encontrado com “${search.value.trim()}”.`;
    nav.scrollTo({ left: tab.a.offsetLeft - nav.offsetLeft - 16 });
  }
  search.addEventListener('input', render);
  nav.addEventListener('click', () => { if (search.value) { search.value = ''; render(); } });
  addEventListener('hashchange', () => { search.value = ''; render(); });
  $('#sorteio').addEventListener('click', () => {
    if (shown.length) open(shown[Math.floor(Math.random() * shown.length)].url, '_blank', 'noopener');
  });
  render();

  // O formulário abre uma issue preenchida; .github/workflows/links.yml grava o link.
  const dialog = $('#novo'), form = $('#novo form'), f = form.elements, error = $('#erro');
  f.categoria.append(...cats.map(c => new Option(c)), new Option('Nova categoria…', ''));
  const toggleNew = () => { $('#outra').hidden = f.categoria.value !== ''; f.outra.required = f.categoria.value === ''; };
  f.categoria.addEventListener('change', toggleNew);
  $('#adicionar').addEventListener('click', () => {
    form.reset();
    error.textContent = '';
    f.categoria.value = tabs.find(t => t.id && t.id === location.hash.slice(1))?.name ?? cats[0];
    toggleNew();
    dialog.showModal();
  });
  $('#cancelar').addEventListener('click', () => dialog.close());
  form.addEventListener('submit', e => {
    e.preventDefault();
    try {
      const l = makeLine({ url: f.url.value, name: f.nome.value, category: f.categoria.value || f.outra.value, context: f.contexto.value }, links);
      const q = new URLSearchParams({ title: `Novo link: ${l.name}`, body: `url: ${l.url}\nnome: ${l.name}\ncategoria: ${l.category}\ncontexto: ${l.context}` });
      open(`https://github.com/${REPO}/issues/new?${q}`, '_blank', 'noopener');
      dialog.close();
    } catch (err) { error.textContent = err.message; }
  });
} catch (e) {
  console.error(e);
  empty.hidden = false;
  empty.textContent = 'Não foi possível carregar os links. Recarregue a página.';
}
