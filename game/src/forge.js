// forge.js — the rules of Letterforge, with no DOM in it.
// A forge holds the run's state; the UI drives it with submitWord()
// and tick(dt) and renders whatever state says. Keeping the rules
// pure means they can be tested headlessly in Node.
import { SEEDS, canForm, isWord, wordsForRack, shuffledRack } from './words.js';

// Base points by word length, before the combo multiplier.
export const BASE_POINTS = { 3: 10, 4: 25, 5: 50, 6: 90, 7: 150 };
export const MAX_COMBO = 5;
export const HEAT_MAX = 100;

// Points needed in one level to advance to the next.
export function levelTarget(level) {
  return 200 + (level - 1) * 120;
}

// Heat lost per second while playing.
export function heatDrain(level) {
  return 2.2 + (level - 1) * 0.35;
}

// Heat a forged word stokes back into the fire.
export function heatGain(length) {
  return 6 + 4 * (length - 3);
}

const VOWELS = new Set(['A', 'E', 'I', 'O', 'U']);
function vowelCount(word) {
  let n = 0;
  for (const ch of word) if (VOWELS.has(ch)) n++;
  return n;
}

export function createForge(rng) {
  const state = {
    phase: 'title', // 'title' | 'play' | 'levelup' | 'over'
    level: 1,
    score: 0,
    levelScore: 0,
    target: levelTarget(1),
    heat: HEAT_MAX,
    combo: 1,
    chain: 0,
    maxCombo: 1,
    rack: [],
    levelSeed: '',
    tempered: -1, // index into rack, or -1 for none
    temperedLetter: '',
    found: [], // words forged this level
    allFound: [], // words forged this run
    wordsLeft: 0,
    bestWord: '',
    attempts: 0,
    successes: 0,
    message: null, // { text, kind: 'good' | 'bad' | 'info' }
    lastGain: null, // { word, points, multiplier, chained }
    paused: false,
  };

  function pickSeed(level) {
    let seed = SEEDS[Math.floor(rng() * SEEDS.length)];
    // Later levels favour leaner racks: re-pick vowel-heavy seeds.
    for (let tries = 0; level >= 3 && vowelCount(seed) >= 3 && tries < 5; tries++) {
      seed = SEEDS[Math.floor(rng() * SEEDS.length)];
    }
    return seed;
  }

  function refreshWordsLeft() {
    const remaining = wordsForRack(state.rack).filter((w) => !state.allFound.includes(w));
    state.wordsLeft = remaining.length;
    return remaining;
  }

  function dealRack() {
    state.levelSeed = pickSeed(state.level);
    state.rack = shuffledRack(state.levelSeed, rng);
    state.tempered = -1;
    state.temperedLetter = '';
    refreshWordsLeft();
  }

  function start() {
    state.level = 1;
    state.score = 0;
    state.levelScore = 0;
    state.target = levelTarget(1);
    state.heat = HEAT_MAX;
    state.combo = 1;
    state.chain = 0;
    state.maxCombo = 1;
    state.found = [];
    state.allFound = [];
    state.bestWord = '';
    state.attempts = 0;
    state.successes = 0;
    state.message = null;
    state.lastGain = null;
    state.paused = false;
    dealRack();
    state.phase = 'play';
  }

  // Choose the next tempered tile: a letter some remaining word needs,
  // so the chain can always be continued.
  function pickTempered(remaining) {
    if (remaining.length === 0) {
      state.tempered = -1;
      state.temperedLetter = '';
      return;
    }
    const letters = new Set();
    for (const w of remaining) for (const ch of w) letters.add(ch);
    const candidates = state.rack
      .map((ch, i) => (letters.has(ch) ? i : -1))
      .filter((i) => i >= 0);
    state.tempered = candidates[Math.floor(rng() * candidates.length)];
    state.temperedLetter = state.rack[state.tempered];
  }

  function reject(reason) {
    state.message = { text: reason, kind: 'bad' };
    return { ok: false, reason, points: 0, multiplier: 0, comboAfter: state.combo, heatAfter: state.heat };
  }

  function submitWord(raw) {
    const word = String(raw || '').trim().toUpperCase();
    if (state.phase !== 'play' || state.paused) return reject('The forge is not lit.');
    if (word.length < 3) return reject('Too short — 3 letters minimum.');
    state.attempts++;
    if (!canForm(word, state.rack)) return reject('Those letters are not on your rack.');
    if (state.allFound.includes(word)) return reject('Already forged — find a new word.');
    if (!isWord(word)) return reject('Not in the word list.');

    // The tempered-letter chain decides the multiplier.
    let multiplier = 1;
    let chained = false;
    if (state.tempered >= 0) {
      if (word.includes(state.temperedLetter)) {
        multiplier = state.combo;
        chained = true;
        state.chain++;
        state.combo = Math.min(MAX_COMBO, state.combo + 1);
        state.maxCombo = Math.max(state.maxCombo, state.combo);
      } else {
        state.combo = 1;
        state.chain = 0;
      }
    }
    const points = (BASE_POINTS[word.length] || 10) * multiplier;
    state.score += points;
    state.levelScore += points;
    state.successes++;
    state.found.push(word);
    state.allFound.push(word);
    if (word.length > state.bestWord.length) state.bestWord = word;
    state.heat = Math.min(HEAT_MAX, state.heat + heatGain(word.length));
    state.lastGain = { word, points, multiplier, chained };
    state.message = chained
      ? { text: `${word} — chain ×${multiplier}! The gold letter carries on.`, kind: 'good' }
      : state.tempered >= 0
        ? { text: `${word} forged, but the chain broke — combo back to ×1.`, kind: 'info' }
        : { text: `${word} forged! Watch for the gold tile.`, kind: 'good' };

    const remaining = refreshWordsLeft();
    pickTempered(remaining);
    if (state.levelScore >= state.target) state.phase = 'levelup';
    return { ok: true, reason: '', points, multiplier, comboAfter: state.combo, heatAfter: state.heat };
  }

  function nextLevel() {
    state.level++;
    state.levelScore = 0;
    state.target = levelTarget(state.level);
    state.heat = HEAT_MAX;
    state.combo = 1;
    state.chain = 0;
    state.found = [];
    state.message = { text: `Level ${state.level} — the fire burns hotter.`, kind: 'info' };
    state.lastGain = null;
    dealRack();
    state.phase = 'play';
  }

  // Advance the clock. Returns true when the forge just went cold.
  function tick(dt) {
    if (state.phase !== 'play' || state.paused || dt <= 0) return false;
    state.heat -= dt * heatDrain(state.level);
    if (state.heat <= 0) {
      state.heat = 0;
      state.phase = 'over';
      state.message = { text: 'The forge went cold.', kind: 'bad' };
      return true;
    }
    return false;
  }

  function shuffleRack() {
    const letters = shuffledRack(state.rack.join(''), rng);
    state.rack = letters;
    if (state.temperedLetter) {
      state.tempered = state.rack.indexOf(state.temperedLetter);
    }
  }

  // A hint costs heat and reveals one remaining word, preferring one
  // that keeps the tempered chain alive.
  function hint() {
    if (state.phase !== 'play' || state.heat <= 10) return null;
    const remaining = wordsForRack(state.rack).filter((w) => !state.allFound.includes(w));
    if (remaining.length === 0) return null;
    const chained = state.temperedLetter
      ? remaining.filter((w) => w.includes(state.temperedLetter))
      : [];
    const pool = chained.length > 0 ? chained : remaining;
    const word = pool[Math.floor(rng() * pool.length)];
    state.heat = Math.max(1, state.heat - 8);
    state.message = { text: `The smith whispers: try ${word}.`, kind: 'info' };
    return word;
  }

  function setPaused(value) {
    state.paused = Boolean(value);
  }

  function accuracy() {
    return state.attempts === 0 ? 1 : state.successes / state.attempts;
  }

  function rankTitle() {
    if (state.score >= 2000) return 'Forge Legend';
    if (state.score >= 1200) return 'Master Smith';
    if (state.score >= 700) return 'Smith';
    if (state.score >= 300) return 'Journeyman';
    return 'Apprentice';
  }

  return { state, start, submitWord, nextLevel, tick, shuffleRack, hint, setPaused, accuracy, rankTitle };
}
