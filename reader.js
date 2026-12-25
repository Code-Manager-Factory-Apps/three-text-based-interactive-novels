import { fresh, load, choose, advance, save } from './engine.js';

const STAT_ORDER = {
  powder: ['Valour', 'Command', 'Tactics', 'Loyalty', 'Reputation', 'Health'],
  dust: ['Negotiation', 'Engineering', 'Nerve', 'Standing'],
  watch: ['Tactics', 'Diplomacy', 'Grit', 'Rank'],
};

function appendFormatted(parent, source) {
  // The only supported inline markup is **bold**. All source text is inserted as
  // text nodes, so story copy can never become executable HTML.
  const text = String(source ?? '');
  const pieces = text.split('**');
  pieces.forEach((piece, index) => {
    if (index % 2) {
      const strong = document.createElement('strong');
      strong.textContent = piece;
      parent.append(strong);
    } else {
      parent.append(document.createTextNode(piece));
    }
  });
}

function appendParagraphs(parent, source) {
  String(source ?? '').trim().split(/\n\s*\n/).filter(Boolean).forEach((part) => {
    const paragraph = document.createElement('p');
    appendFormatted(paragraph, part.trim());
    parent.append(paragraph);
  });
}

function signed(value) {
  const number = Number(value) || 0;
  return `${number > 0 ? '+' : number < 0 ? '−' : ''}${Math.abs(number)}`;
}

function feedbackLines(result) {
  const lines = [];
  const delta = result?.delta;
  if (delta && typeof delta === 'object') {
    Object.entries(delta).forEach(([name, amount]) => {
      const value = Number(amount) || 0;
      if (value) lines.push(`${name} ${signed(value)}`);
    });
  }
  return lines;
}

function clear(node) {
  node.replaceChildren();
}

/** Mount one book reader into the page's main#app element. */
export function mount(root, id, book) {
  const names = STAT_ORDER[id] || Object.keys(book.initial || {});
  let state = load(book);
  if (!state || typeof state !== 'object') state = fresh(book);

  const stats = document.createElement('section');
  stats.id = 'stats';
  stats.className = 'reader-stats';
  stats.setAttribute('aria-label', 'Current statistics');

  const statsBar = document.createElement('div');
  statsBar.className = 'reader-stats-bar';
  const statsTitle = document.createElement('span');
  statsTitle.className = 'reader-stats-title';
  statsTitle.textContent = 'Your standing';
  const toggle = document.createElement('button');
  toggle.id = 'toggle';
  toggle.className = 'reader-stats-toggle';
  toggle.type = 'button';
  toggle.setAttribute('aria-expanded', 'true');
  toggle.setAttribute('aria-controls', 'values');
  toggle.textContent = 'Hide';
  statsBar.append(statsTitle, toggle);

  const values = document.createElement('div');
  values.id = 'values';
  values.className = 'reader-stat-values';
  stats.append(statsBar, values);

  const scene = document.createElement('section');
  scene.id = 'scene';
  scene.className = 'reader-scene';
  scene.setAttribute('aria-live', 'off');
  const eyebrow = document.createElement('p');
  eyebrow.className = 'reader-eyebrow';
  const heading = document.createElement('h1');
  heading.id = 'chapter';
  const prose = document.createElement('div');
  prose.id = 'prose';
  prose.className = 'reader-prose';
  const feedback = document.createElement('div');
  feedback.id = 'feedback';
  feedback.className = 'reader-feedback';
  feedback.setAttribute('aria-live', 'polite');
  const choices = document.createElement('div');
  choices.id = 'choices';
  choices.className = 'reader-choices';
  scene.append(eyebrow, heading, prose, feedback, choices);

  const restart = document.createElement('button');
  restart.id = 'restart';
  restart.className = 'reader-restart';
  restart.type = 'button';
  restart.textContent = 'Start this book over';
  root.replaceChildren(stats, scene, restart);

  toggle.addEventListener('click', () => {
    const expanded = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!expanded));
    values.hidden = expanded;
    stats.classList.toggle('is-collapsed', expanded);
    toggle.textContent = expanded ? 'Show' : 'Hide';
  });

  function showStats() {
    clear(values);
    names.forEach((name) => {
      const item = document.createElement('div');
      item.className = 'reader-stat';
      const label = document.createElement('span');
      label.className = 'reader-stat-name';
      label.textContent = name;
      const value = document.createElement('strong');
      value.className = 'reader-stat-number';
      value.textContent = String(state.stats?.[name] ?? 0);
      item.append(label, value);
      values.append(item);
    });
  }

  function showResult() {
    clear(feedback);
    feedback.classList.remove('is-visible', 'is-success', 'is-failure');
    if (!state.result) return;
    feedback.classList.add('is-visible');
    feedback.classList.toggle('is-success', state.result.passed === true);
    feedback.classList.toggle('is-failure', state.result.passed === false);
    const status = document.createElement('p');
    status.className = 'reader-result-status';
    status.textContent = state.result.passed === true ? 'Check passed' : state.result.passed === false ? 'Check failed' : 'Outcome';
    feedback.append(status);
    const text = document.createElement('div');
    text.className = 'reader-result-text';
    appendParagraphs(text, state.result.text || '');
    feedback.append(text);
    const changes = feedbackLines(state.result);
    if (changes.length) {
      const changeList = document.createElement('p');
      changeList.className = 'reader-stat-changes';
      changeList.textContent = changes.join(' · ');
      feedback.append(changeList);
    }
  }

  function render({ recoverFocus = false } = {}) {
    showStats();
    clear(prose);
    clear(choices);
    showResult();
    const atEnd = state.phase === 'end';
    scene.classList.toggle('is-ending', atEnd);
    scene.classList.remove('is-entering');
    // Re-add on the next frame so the quiet fade runs on each new passage.
    requestAnimationFrame(() => scene.classList.add('is-entering'));
    if (atEnd) {
      const endingIndex = Number.isInteger(state.end) ? state.end : 0;
      const ending = book.endings?.[endingIndex] || book.endings?.[0];
      eyebrow.textContent = 'The final chapter';
      heading.textContent = ending?.title || 'The End';
      appendParagraphs(prose, typeof ending?.text === 'function' ? ending.text(state) : ending?.text || '');
      const replay = document.createElement('button');
      replay.id = 'replay';
      replay.className = 'reader-action reader-replay';
      replay.type = 'button';
      replay.textContent = 'Play again';
      replay.addEventListener('click', () => restartBook(true));
      choices.append(replay);
    } else {
      const chapter = book.chapters?.[state.i];
      eyebrow.textContent = `Chapter ${state.i + 1} of ${book.chapters?.length || 0}`;
      heading.textContent = chapter?.title || book.title || 'Story';
      appendParagraphs(prose, typeof chapter?.text === 'function' ? chapter.text(state) : chapter?.text || '');
      if (state.phase === 'result') {
        const next = document.createElement('button');
        next.id = 'continue';
        next.className = 'reader-action reader-continue';
        next.type = 'button';
        next.textContent = state.i === book.chapters.length - 1 ? 'See the ending' : 'Continue';
        next.addEventListener('click', () => {
          state = advance(book, state);
          save(book, state);
          render({ recoverFocus: true });
        });
        choices.append(next);
      } else {
        (chapter?.choices || []).forEach((choice, index) => {
          if (choice.when && !choice.when(state)) return;
          const button = document.createElement('button');
          button.className = 'choice';
          button.type = 'button';
          const label = document.createElement('span');
          label.className = 'reader-choice-label';
          appendFormatted(label, choice.label || 'Choose');
          button.append(label);
          if (choice.check) {
            const hint = document.createElement('span');
            hint.className = 'reader-check-hint';
            hint.textContent = `[${choice.check[0]} ${choice.check[1]}]`;
            button.append(hint);
          }
          button.addEventListener('click', () => {
            state = choose(book, state, index);
            save(book, state);
            render({ recoverFocus: true });
          });
          choices.append(button);
        });
      }
    }
    if (recoverFocus) {
      (choices.querySelector('button') || heading).focus({ preventScroll: true });
      (state.phase === 'result' ? feedback : scene).scrollIntoView({ block: 'start', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    }
  }

  function restartBook(replay = false) {
    if (!replay && !window.confirm('Start this book over and replace its saved progress?')) return;
    state = fresh(book);
    save(book, state);
    render({ recoverFocus: true });
  }

  restart.addEventListener('click', () => restartBook(false));
  render();
}

