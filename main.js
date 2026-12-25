import { mount } from './reader.js';
import powder from './stories/powder.js';
import dust from './stories/dust.js';
import watch from './stories/watch.js';
import { load } from './engine.js';

const books = { powder, dust, watch };
const routes = { powder: './powder.html', dust: './dust.html', watch: './watch.html' };
const artAlt = {
  powder: 'An engraved landscape of a powder-age army on campaign',
  dust: 'An engraved desert oil frontier beneath a wide sky',
  watch: 'An engraved patrol ship crossing a field of distant stars'
};

function node(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function progressFor(book) {
  const state = load(book);
  const changed = Object.keys(book.initial).some((key) => state.stats[key] !== book.initial[key]);
  const started = state.i > 0 || state.phase !== 'read' || changed || Object.keys(state.flags || {}).length > 0;
  if (!started) return { state, label: 'Begin', detail: 'Begin this story' };
  if (state.phase === 'end') return { state, label: 'Read again', detail: 'Story complete · play again' };
  return {
    state,
    label: 'Resume',
    detail: state.phase === 'result' ? `Continue · ${book.chapters[state.i]?.title || 'Your story'}` : `Resume · ${book.chapters[state.i]?.title || 'Your story'}`
  };
}

function makeCard(item, index) {
  const book = books[item.id];
  const progress = progressFor(book);
  const article = node('article', `book book-${item.id}`);
  article.dataset.game = item.id;
  article.style.setProperty('--book-accent', `var(--accent-${item.id})`);

  const link = node('a', 'book-link');
  link.href = routes[item.id];
  link.setAttribute('aria-label', `${progress.detail}: ${item.name}`);
  const visual = node('div', 'book-art');
  const image = document.createElement('img');
  image.src = item.image;
  image.alt = artAlt[item.id];
  image.width = 800;
  image.height = 500;
  image.loading = index === 0 ? 'eager' : 'lazy';
  visual.append(image);
  const era = node('span', 'era-label', {
    powder: 'The Eastern Campaign · 1793',
    dust: 'The oil frontier · 1920s',
    watch: 'The Outer Reach · Far future'
  }[item.id]);
  visual.append(era);

  const content = node('div', 'book-copy');
  const heading = node('h3', 'book-title', item.name);
  const hook = node('p', 'book-hook', item.description);
  const action = node('span', 'book-action');
  const arrow = node('span', 'action-arrow', '↗');
  action.append(node('span', 'action-label', progress.label), arrow);
  content.append(heading, hook, action);
  link.append(visual, content);
  article.append(link);
  return article;
}

async function renderLibrary(root) {
  const schema = await fetch('./site.schema.json').then(response => response.json());
  const { meta, hero, sections, footer } = schema;
  document.title = meta.title;
  const section = sections[0];
  const intro = node('section', 'hero');
  intro.setAttribute('aria-labelledby', 'hero-heading');
  const eyebrow = node('p', 'eyebrow');
  eyebrow.append(node('span', 'eyebrow-rule'), document.createTextNode('Original interactive fiction'));
  const title = node('h1', 'hero-title');
  title.id = 'hero-heading';
  hero.headline.split('\n').forEach((line, i) => {
    if (i) title.append(document.createElement('br'));
    title.append(document.createTextNode(line));
  });
  const sub = node('p', 'hero-subtitle', hero.subheadline);
  const cta = node('a', 'hero-cta', hero.cta_label);
  cta.href = hero.cta_href;
  cta.append(node('span', 'cta-arrow', '↓'));
  const aside = node('div', 'hero-index');
  aside.setAttribute('aria-hidden', 'true');
  aside.append(node('span', 'hero-index-number', '03'), node('span', 'hero-index-line'), node('span', 'hero-index-label', 'Stories'));
  intro.append(eyebrow, title, sub, cta, aside);

  const shelf = node('section', 'library-section');
  shelf.id = section.id;
  shelf.setAttribute('aria-labelledby', 'books-heading');
  const sectionHead = node('div', 'section-heading');
  sectionHead.append(node('p', 'eyebrow', 'The collection'), node('h2', '', section.heading), node('span', 'section-count', '01 — 03'));
  const grid = node('div', 'book-grid');
  section.items.forEach((item, index) => grid.append(makeCard(item, index)));
  shelf.append(sectionHead, grid);
  root.replaceChildren(intro, shelf);
  const footerNote = document.querySelector('.site-footer span:first-child');
  if (footerNote && footer?.note) footerNote.textContent = footer.note;
}

const root = document.querySelector('#app');
const id = document.body.dataset.game;
if (id === 'library') renderLibrary(root);
else if (books[id]) mount(root, id, books[id]);

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }, { once: true });
}
