import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { fresh, choose, advance } from './engine.js';

const SITE_DIR = path.dirname(fileURLToPath(import.meta.url));

const EXPECTED_RUNTIME_FILES = [
  './index.html',
  './powder.html',
  './dust.html',
  './watch.html',
  './style.css',
  './reader.css',
  './main.js',
  './reader.js',
  './engine.js',
  './site.schema.json',
  './art/powder.svg',
  './art/dust.svg',
  './art/watch.svg',
  './stories/powder.js',
  './stories/dust.js',
  './stories/watch.js',
];

const EXPECTED_BOOKS = [
  {
    id: 'powder',
    title: 'The Powder Officer',
    stats: ['Valour', 'Command', 'Tactics', 'Loyalty', 'Reputation', 'Health'],
  },
  {
    id: 'dust',
    title: 'Red Dust Rising',
    stats: ['Negotiation', 'Engineering', 'Nerve', 'Standing'],
  },
  {
    id: 'watch',
    title: 'The Long Watch',
    stats: ['Tactics', 'Diplomacy', 'Grit', 'Rank'],
  },
];

const errors = [];
const warnings = [];

function fail(msg) {
  errors.push(msg);
}

function warn(msg) {
  warnings.push(msg);
}

function resolveSiteRel(fromFile, ref) {
  if (!ref || typeof ref !== 'string') return null;
  const trimmed = ref.trim();
  if (
    !trimmed ||
    trimmed.startsWith('#') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:') ||
    trimmed.startsWith('mailto:') ||
    trimmed.startsWith('javascript:')
  ) {
    return null;
  }

  const clean = trimmed.split(/[?#]/)[0];
  const baseDir = path.dirname(path.join(SITE_DIR, fromFile));
  const target = clean === '' || clean === '.' || clean === './'
    ? path.join(SITE_DIR, 'index.html')
    : path.resolve(baseDir, clean);

  const rel = path.relative(SITE_DIR, target);
  if (rel.startsWith('..') || path.isAbsolute(rel)) {
    return { target, outside: true, ref: trimmed };
  }
  return { target, outside: false, ref: trimmed, rel };
}

function checkFileExists(relPath, label = relPath) {
  const clean = relPath.replace(/^\.\//, '');
  const full = path.join(SITE_DIR, clean);
  if (!fs.existsSync(full)) {
    fail(`Missing file: ${label} (${relPath})`);
    return null;
  }
  const stat = fs.statSync(full);
  if (!stat.isFile() || stat.size === 0) {
    fail(`Empty or non-file: ${label} (${relPath})`);
    return null;
  }
  return full;
}

function verifyOfflineManifest() {
  console.log('=== Offline Manifest (sw.js) ===');
  const swPath = checkFileExists('./sw.js', 'service worker');
  if (!swPath) return;

  const swSrc = fs.readFileSync(swPath, 'utf8');
  const match = swSrc.match(/PRECACHE_URLS\s*=\s*\[([\s\S]*?)\]/);
  if (!match) {
    fail('sw.js: could not locate PRECACHE_URLS array');
    return;
  }

  const manifestEntries = [...match[1].matchAll(/['"]([^'"]+)['"]/g)].map((m) => m[1]);
  const manifestSet = new Set(manifestEntries);

  if (!manifestSet.has('./')) {
    fail('sw.js: PRECACHE_URLS missing "./"');
  }

  for (const runtimeFile of EXPECTED_RUNTIME_FILES) {
    if (!manifestSet.has(runtimeFile)) {
      fail(`sw.js: PRECACHE_URLS missing runtime path "${runtimeFile}"`);
    }
  }

  for (const entry of manifestEntries) {
    if (entry === './') {
      checkFileExists('./index.html', 'sw.js manifest "./"');
      continue;
    }
    if (!entry.startsWith('./')) {
      fail(`sw.js: manifest entry "${entry}" must be relative starting with "./"`);
      continue;
    }
    checkFileExists(entry, `sw.js manifest "${entry}"`);
  }

  console.log(`Manifest entries: ${manifestEntries.length} (expected ${EXPECTED_RUNTIME_FILES.length + 1})`);
}

function verifyRoutesAndAssets() {
  console.log('\n=== Routes, Schema & Assets ===');

  for (const rel of EXPECTED_RUNTIME_FILES) {
    checkFileExists(rel);
  }

  const htmlPages = [
    { file: 'index.html', expectedGame: 'library' },
    { file: 'powder.html', expectedGame: 'powder' },
    { file: 'dust.html', expectedGame: 'dust' },
    { file: 'watch.html', expectedGame: 'watch' },
  ];

  for (const { file, expectedGame } of htmlPages) {
    const full = path.join(SITE_DIR, file);
    if (!fs.existsSync(full)) continue;
    const html = fs.readFileSync(full, 'utf8');

    const bodyMatch = html.match(/<body\b[^>]*data-game=["']([^"']+)["']/i);
    if (!bodyMatch) {
      fail(`${file}: missing body[data-game]`);
    } else if (bodyMatch[1] !== expectedGame) {
      fail(`${file}: expected body[data-game="${expectedGame}"], got "${bodyMatch[1]}"`);
    }

    const attrMatches = [...html.matchAll(/\b(?:href|src)=["']([^"']+)["']/gi)];
    for (const m of attrMatches) {
      const resolved = resolveSiteRel(file, m[1]);
      if (!resolved) continue;
      if (resolved.outside) {
        fail(`${file}: route escapes site/ -> "${resolved.ref}"`);
      } else if (!fs.existsSync(resolved.target)) {
        fail(`${file}: broken route "${resolved.ref}" -> missing ${resolved.rel}`);
      }
    }

    if (expectedGame !== 'library') {
      if (!html.includes('./index.html')) {
        fail(`${file}: missing link back to ./index.html`);
      }
      if (!html.includes('./reader.css')) {
        fail(`${file}: missing ./reader.css link`);
      }
    }
  }

  const schemaPath = path.join(SITE_DIR, 'site.schema.json');
  if (fs.existsSync(schemaPath)) {
    try {
      const schema = JSON.parse(fs.readFileSync(schemaPath, 'utf8'));
      if (schema.schema_version !== 1) {
        fail(`site.schema.json: expected schema_version 1, got ${schema.schema_version}`);
      }
      if (schema.hero?.cta_href !== '#books') {
        fail(`site.schema.json: hero.cta_href should be "#books", got "${schema.hero?.cta_href}"`);
      }
      if (schema.hero?.image) {
        const res = resolveSiteRel('site.schema.json', schema.hero.image);
        if (res && (res.outside || !fs.existsSync(res.target))) {
          fail(`site.schema.json: broken hero.image "${schema.hero.image}"`);
        }
      }
      const items = schema.sections?.[0]?.items;
      if (!Array.isArray(items) || items.length !== EXPECTED_BOOKS.length) {
        fail('site.schema.json: sections[0].items must contain 3 items');
      } else {
        EXPECTED_BOOKS.forEach((spec, idx) => {
          const item = items[idx];
          if (!item || item.id !== spec.id) {
            fail(`site.schema.json: items[${idx}].id expected "${spec.id}", got "${item?.id}"`);
          }
          if (item?.name !== spec.title) {
            fail(`site.schema.json: items[${idx}].name expected "${spec.title}", got "${item?.name}"`);
          }
          const expectedImg = `./art/${spec.id}.svg`;
          if (item?.image !== expectedImg) {
            fail(`site.schema.json: items[${idx}].image expected "${expectedImg}", got "${item?.image}"`);
          } else {
            checkFileExists(expectedImg, `schema item ${spec.id} image`);
          }
        });
      }
    } catch (err) {
      fail(`site.schema.json: invalid JSON (${err.message})`);
    }
  }

  for (const spec of EXPECTED_BOOKS) {
    const svgPath = path.join(SITE_DIR, 'art', `${spec.id}.svg`);
    if (!fs.existsSync(svgPath)) continue;
    const svg = fs.readFileSync(svgPath, 'utf8');
    if (!/viewBox=["']0\s+0\s+800\s+500["']/i.test(svg)) {
      fail(`art/${spec.id}.svg: missing viewBox="0 0 800 500"`);
    }
    if (/<text\b/i.test(svg)) {
      fail(`art/${spec.id}.svg: contains <text> lettering`);
    }
  }

  for (const jsFile of ['main.js', 'reader.js', 'engine.js']) {
    const jsPath = path.join(SITE_DIR, jsFile);
    if (!fs.existsSync(jsPath)) continue;
    const src = fs.readFileSync(jsPath, 'utf8');
    const importMatches = [...src.matchAll(/\bfrom\s+['"](\.[^'"]+)['"]/g)];
    for (const m of importMatches) {
      const res = resolveSiteRel(jsFile, m[1]);
      if (res && (res.outside || !fs.existsSync(res.target))) {
        fail(`${jsFile}: broken import "${m[1]}"`);
      }
    }
  }
}

function addUniqueProse(sentenceMap, text) {
  if (typeof text !== 'string') return;
  for (const para of text.split(/\n\s*\n/)) {
    const trimmed = para.trim();
    if (!trimmed) continue;
    const sentences = trimmed.split(/(?<=[.!?…]["”'’]?)\s+/);
    for (const s of sentences) {
      const clean = s.trim();
      if (!clean) continue;
      const key = clean.replace(/\b\d+\b/g, '#');
      if (!sentenceMap.has(key)) {
        sentenceMap.set(key, clean.split(/\s+/).filter(Boolean).length);
      }
    }
  }
}

function countWordsInMap(sentenceMap) {
  let words = 0;
  for (const count of sentenceMap.values()) {
    words += count;
  }
  return words;
}

function stateKey(s) {
  const flagList = Object.keys(s.flags).filter((k) => s.flags[k]).sort().join(',');
  return `${s.i}|${JSON.stringify(s.stats)}|${flagList}`;
}

function formatWitnessPath(pathSteps) {
  return pathSteps
    .map((step) => `C${step.chapter + 1}:${step.choiceIndex}${step.passed === null ? '' : step.passed ? '(W)' : '(L)'}`)
    .join(' -> ');
}

async function verifyBook(spec) {
  const storyPath = path.join(SITE_DIR, 'stories', `${spec.id}.js`);
  if (!fs.existsSync(storyPath)) {
    fail(`Cannot verify story "${spec.id}": missing stories/${spec.id}.js`);
    return;
  }

  const mod = await import(pathToFileURL(storyPath).href);
  const book = mod.default;
  if (!book || typeof book !== 'object') {
    fail(`stories/${spec.id}.js: missing default export`);
    return;
  }

  if (book.id !== spec.id) fail(`${spec.id}: book.id expected "${spec.id}", got "${book.id}"`);
  if (book.title !== spec.title) fail(`${spec.id}: book.title expected "${spec.title}", got "${book.title}"`);

  const actualStats = Object.keys(book.initial || {});
  if (JSON.stringify(actualStats) !== JSON.stringify(spec.stats)) {
    fail(`${spec.id}: initial stats expected [${spec.stats.join(', ')}], got [${actualStats.join(', ')}]`);
  }
  for (const statName of spec.stats) {
    const expectedVal = statName === 'Health' ? 90 : 30;
    if (book.initial?.[statName] !== expectedVal) {
      fail(`${spec.id}: initial.${statName} expected ${expectedVal}, got ${book.initial?.[statName]}`);
    }
  }

  if (!Array.isArray(book.chapters) || book.chapters.length < 6 || book.chapters.length > 8) {
    fail(`${spec.id}: expected 6–8 chapters, got ${book.chapters?.length}`);
    return;
  }
  if (!Array.isArray(book.endings) || book.endings.length !== 3) {
    fail(`${spec.id}: expected 3 endings, got ${book.endings?.length}`);
    return;
  }

  const uniqueSentences = new Map();
  const checkedChoices = [];

  book.chapters.forEach((ch, ci) => {
    if (!ch || typeof ch.text !== 'function' || !Array.isArray(ch.choices)) {
      fail(`${spec.id} Ch${ci + 1}: invalid chapter structure`);
      return;
    }
    let hasCheck = false;
    ch.choices.forEach((choice, ki) => {
      if (!choice || !choice.win) {
        fail(`${spec.id} Ch${ci + 1} choice ${ki}: missing win effect`);
        return;
      }
      addUniqueProse(uniqueSentences, choice.win.text);
      if (!choice.win.delta || Object.keys(choice.win.delta).length === 0) {
        fail(`${spec.id} Ch${ci + 1} choice ${ki}: win effect has empty delta`);
      }
      if (Array.isArray(choice.check)) {
        hasCheck = true;
        checkedChoices.push({ ci, ki, label: choice.label, check: choice.check });
        if (!choice.lose) {
          fail(`${spec.id} Ch${ci + 1} choice ${ki}: checked choice missing mandatory lose effect`);
        } else {
          addUniqueProse(uniqueSentences, choice.lose.text);
          if (!choice.lose.delta || Object.keys(choice.lose.delta).length === 0) {
            fail(`${spec.id} Ch${ci + 1} choice ${ki}: lose effect has empty delta`);
          }
        }
      }
    });
    if (!hasCheck) {
      fail(`${spec.id} Ch${ci + 1}: missing a checked choice`);
    }
  });

  const endingWitnesses = new Array(book.endings.length).fill(null);
  const checkWitnesses = new Map();
  for (const item of checkedChoices) {
    checkWitnesses.set(`${item.ci}:${item.ki}`, { ...item, win: null, lose: null });
  }

  const start = fresh(book);
  const visited = new Set([stateKey(start)]);
  const queue = [{ state: start, path: [] }];
  let statesExplored = 0;
  const MAX_STATES = 200000;

  while (queue.length > 0) {
    const { state, path: curPath } = queue.shift();
    statesExplored += 1;
    if (statesExplored > MAX_STATES) {
      fail(`${spec.id}: exceeded state exploration cap (${MAX_STATES})`);
      break;
    }

    const chapter = book.chapters[state.i];
    const introText = chapter.text(state);
    addUniqueProse(uniqueSentences, introText);

    const visibleIndices = [];
    for (let k = 0; k < chapter.choices.length; k += 1) {
      const choice = chapter.choices[k];
      const visible = typeof choice.when !== 'function' || choice.when(state);
      if (visible) visibleIndices.push(k);
    }

    if (visibleIndices.length === 0) {
      fail(`${spec.id} Ch${state.i + 1}: dead-end state with 0 visible choices at ${formatWitnessPath(curPath)}`);
      continue;
    }

    for (const k of visibleIndices) {
      const afterChoice = choose(book, state, k);
      if (afterChoice.phase !== 'result' || !afterChoice.result) {
        fail(`${spec.id} Ch${state.i + 1} choice ${k}: choose() did not enter result phase`);
        continue;
      }

      addUniqueProse(uniqueSentences, afterChoice.result.text);
      const nextPath = [
        ...curPath,
        { chapter: state.i, choiceIndex: k, passed: afterChoice.result.passed },
      ];

      const checkKey = `${state.i}:${k}`;
      if (checkWitnesses.has(checkKey)) {
        const entry = checkWitnesses.get(checkKey);
        if (afterChoice.result.passed === true && !entry.win) {
          entry.win = nextPath;
        } else if (afterChoice.result.passed === false && !entry.lose) {
          entry.lose = nextPath;
        }
      }

      const advanced = advance(book, afterChoice);
      if (advanced.phase === 'end') {
        const endIdx = advanced.end;
        if (!Number.isInteger(endIdx) || endIdx < 0 || endIdx >= book.endings.length) {
          fail(`${spec.id}: invalid ending index ${endIdx} at ${formatWitnessPath(nextPath)}`);
          continue;
        }
        const ending = book.endings[endIdx];
        addUniqueProse(uniqueSentences, ending.text(advanced));
        if (!endingWitnesses[endIdx]) {
          endingWitnesses[endIdx] = nextPath;
        }
      } else if (advanced.phase === 'read') {
        const key = stateKey(advanced);
        if (!visited.has(key)) {
          visited.add(key);
          queue.push({ state: advanced, path: nextPath });
        }
      } else {
        fail(`${spec.id}: unexpected phase "${advanced.phase}" after advance()`);
      }
    }
  }

  const wordCount = countWordsInMap(uniqueSentences);
  console.log(`\n=== ${spec.title} (${spec.id}) ===`);
  console.log(`States explored: ${statesExplored}`);
  console.log(`Unique authored prose words: ${wordCount}`);

  if (wordCount < 4000 || wordCount > 7000) {
    fail(`${spec.id}: unique authored prose words ${wordCount} outside 4000..7000 range`);
  }

  endingWitnesses.forEach((witness, idx) => {
    const title = book.endings[idx]?.title || `Ending ${idx + 1}`;
    if (!witness) {
      fail(`${spec.id}: unreachable ending #${idx + 1} (${title})`);
    } else {
      console.log(`  Ending ${idx + 1} (${title}): ${formatWitnessPath(witness)}`);
    }
  });

  for (const [, entry] of checkWitnesses.entries()) {
    const tag = `Ch${entry.ci + 1} choice ${entry.ki} [${entry.check[0]} ${entry.check[1]}]`;
    const winStr = entry.win ? formatWitnessPath(entry.win) : 'MISSING';
    const loseStr = entry.lose ? formatWitnessPath(entry.lose) : 'MISSING';
    console.log(`  Check ${tag}: win=${winStr} | lose=${loseStr}`);

    if (entry.ci >= 1) {
      if (!entry.win) fail(`${spec.id}: later check ${tag} never passes`);
      if (!entry.lose) fail(`${spec.id}: later check ${tag} never fails`);
    } else if (!entry.win && !entry.lose) {
      fail(`${spec.id}: opening check ${tag} never reached`);
    }
  }
}

async function main() {
  verifyOfflineManifest();
  verifyRoutesAndAssets();

  for (const spec of EXPECTED_BOOKS) {
    await verifyBook(spec);
  }

  console.log('\n=== Summary ===');
  if (warnings.length > 0) {
    console.log(`Warnings (${warnings.length}):`);
    for (const w of warnings) console.log(`  - ${w}`);
  }
  if (errors.length > 0) {
    console.error(`FAILED with ${errors.length} error(s):`);
    for (const e of errors) console.error(`  - ${e}`);
    process.exitCode = 1;
  } else {
    console.log('ALL CHECKS PASSED');
  }
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
