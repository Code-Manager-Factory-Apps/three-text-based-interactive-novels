const STORAGE_PREFIX = 'novels.v1.';

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function clampStat(value) {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function storageKey(book) {
  return `${STORAGE_PREFIX}${book.id}`;
}

function cloneStats(initial) {
  const stats = {};
  if (!isPlainObject(initial)) return stats;
  for (const [key, value] of Object.entries(initial)) {
    stats[key] = Number.isFinite(value) ? clampStat(value) : 0;
  }
  return stats;
}

function validateStats(rawStats, initial) {
  if (!isPlainObject(rawStats) || !isPlainObject(initial)) return null;
  const stats = {};
  for (const key of Object.keys(initial)) {
    const value = rawStats[key];
    if (typeof value !== 'number' || !Number.isInteger(value) || value < 0 || value > 100) {
      return null;
    }
    stats[key] = value;
  }
  return stats;
}

function validateFlags(rawFlags) {
  if (!isPlainObject(rawFlags)) return null;
  const flags = {};
  for (const [key, value] of Object.entries(rawFlags)) {
    if (typeof value !== 'boolean') return null;
    if (value) flags[key] = true;
  }
  return flags;
}

function validateResult(rawResult, initial) {
  if (!isPlainObject(rawResult)) return null;
  if (typeof rawResult.text !== 'string') return null;
  if (rawResult.passed !== null && typeof rawResult.passed !== 'boolean') return null;
  if (!isPlainObject(rawResult.delta)) return null;

  const delta = {};
  for (const [key, value] of Object.entries(rawResult.delta)) {
    if (!Object.prototype.hasOwnProperty.call(initial, key)) return null;
    if (typeof value !== 'number' || !Number.isInteger(value) || value < -100 || value > 100) {
      return null;
    }
    delta[key] = value;
  }

  return {
    text: rawResult.text,
    delta,
    passed: rawResult.passed,
  };
}

function validateState(raw, book) {
  if (!isPlainObject(raw)) return null;
  if (!book || !Array.isArray(book.chapters) || !Array.isArray(book.endings)) return null;

  if (!Number.isInteger(raw.i) || raw.i < 0 || raw.i >= book.chapters.length) return null;
  if (raw.phase !== 'read' && raw.phase !== 'result' && raw.phase !== 'end') return null;

  const stats = validateStats(raw.stats, book.initial);
  if (!stats) return null;

  const flags = validateFlags(raw.flags);
  if (!flags) return null;

  let result = null;
  if (raw.phase === 'result') {
    result = validateResult(raw.result, book.initial);
    if (!result) return null;
  } else if (raw.result !== null) {
    return null;
  }

  let end = null;
  if (raw.phase === 'end') {
    if (!Number.isInteger(raw.end) || raw.end < 0 || raw.end >= book.endings.length) return null;
    end = raw.end;
  } else if (raw.end !== null) {
    return null;
  }

  return {
    i: raw.i,
    stats,
    flags,
    phase: raw.phase,
    result,
    end,
  };
}

/**
 * Create a fresh initial state for a book.
 */
export function fresh(book) {
  return {
    i: 0,
    stats: cloneStats(book?.initial),
    flags: {},
    phase: 'read',
    result: null,
    end: null,
  };
}

/**
 * Load and validate saved state for a book from localStorage, falling back to fresh(book).
 */
export function load(book) {
  if (!book || typeof book.id !== 'string' || !book.id) return fresh(book);

  let rawJson = null;
  try {
    if (typeof localStorage === 'undefined' || localStorage === null) return fresh(book);
    rawJson = localStorage.getItem(storageKey(book));
  } catch {
    return fresh(book);
  }

  if (typeof rawJson !== 'string' || !rawJson) return fresh(book);

  try {
    const parsed = JSON.parse(rawJson);
    return validateState(parsed, book) || fresh(book);
  } catch {
    return fresh(book);
  }
}

/**
 * Persist a book's state to localStorage; returns false on storage failure.
 */
export function save(book, state) {
  if (!book || typeof book.id !== 'string' || !book.id) return false;
  try {
    if (typeof localStorage === 'undefined' || localStorage === null) return false;
    localStorage.setItem(storageKey(book), JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

/**
 * Apply choice k (original chapter choice index) to state s when in 'read' phase.
 */
export function choose(book, s, k) {
  if (!book || !Array.isArray(book.chapters) || !isPlainObject(s)) return s;
  if (s.phase !== 'read') return s;
  if (!Number.isInteger(s.i) || s.i < 0 || s.i >= book.chapters.length) return s;

  const chapter = book.chapters[s.i];
  if (!chapter || !Array.isArray(chapter.choices)) return s;
  if (!Number.isInteger(k) || k < 0 || k >= chapter.choices.length) return s;

  const choice = chapter.choices[k];
  if (!choice) return s;
  if (typeof choice.when === 'function' && !choice.when(s)) return s;

  let passed = null;
  let effect = choice.win;
  if (Array.isArray(choice.check) && choice.check.length >= 2) {
    const [stat, min] = choice.check;
    const current = Number.isFinite(s.stats?.[stat]) ? s.stats[stat] : 0;
    passed = current >= min;
    effect = passed ? choice.win : choice.lose;
  }

  if (!effect) return s;

  const nextStats = { ...s.stats };
  const actualDelta = {};
  if (isPlainObject(effect.delta)) {
    for (const [stat, change] of Object.entries(effect.delta)) {
      if (!Object.prototype.hasOwnProperty.call(nextStats, stat)) continue;
      if (typeof change !== 'number' || !Number.isFinite(change)) continue;
      const prev = nextStats[stat];
      const next = clampStat(prev + change);
      const diff = next - prev;
      nextStats[stat] = next;
      if (diff !== 0) actualDelta[stat] = diff;
    }
  }

  const nextFlags = { ...s.flags };
  if (Array.isArray(effect.set)) {
    for (const flag of effect.set) {
      if (typeof flag === 'string' && flag.length > 0) {
        nextFlags[flag] = true;
      }
    }
  }

  return {
    i: s.i,
    stats: nextStats,
    flags: nextFlags,
    phase: 'result',
    result: {
      text: typeof effect.text === 'string' ? effect.text : '',
      delta: actualDelta,
      passed,
    },
    end: null,
  };
}

function resolveEnding(book, state) {
  const endings = book.endings;
  if (!Array.isArray(endings) || endings.length === 0) return null;

  for (let idx = 0; idx < endings.length; idx += 1) {
    const ending = endings[idx];
    if (ending && typeof ending.when === 'function') {
      if (ending.when(state)) return idx;
    } else if (ending) {
      return idx;
    }
  }

  return endings.length - 1;
}

/**
 * Advance from 'result' phase to the next chapter or to the matching ending.
 */
export function advance(book, s) {
  if (!book || !Array.isArray(book.chapters) || !isPlainObject(s)) return s;
  if (s.phase !== 'result') return s;
  if (!Number.isInteger(s.i) || s.i < 0 || s.i >= book.chapters.length) return s;

  const baseState = {
    i: s.i,
    stats: { ...s.stats },
    flags: { ...s.flags },
    phase: 'read',
    result: null,
    end: null,
  };

  if (s.i + 1 < book.chapters.length) {
    return {
      ...baseState,
      i: s.i + 1,
    };
  }

  const end = resolveEnding(book, baseState);
  return {
    ...baseState,
    phase: 'end',
    end,
  };
}
