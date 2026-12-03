// shots.js — deterministic screenshot scenes behind ?shot=start|play|forge|end.
// Each scene drives the real forge rules (submits real words through
// submitWord) so the frame is a state a player can actually reach.
import { wordsForRack } from './words.js';

// Tile indexes spelling the first `count` letters of `word` on `rack`.
function indexesFor(rack, word, count) {
  const used = new Set();
  const out = [];
  for (const ch of word.slice(0, count)) {
    const i = rack.findIndex((c, j) => c === ch && !used.has(j));
    if (i < 0) break;
    used.add(i);
    out.push(i);
  }
  return out;
}

function remaining(forge) {
  return wordsForRack(forge.state.rack).filter((w) => !forge.state.allFound.includes(w));
}

// Forge one word. With maxLen, prefer words of exactly that length
// (screenshot scenes use 4-letter words so the level target is not
// crossed mid-scene); chaining prefers words with the tempered letter.
function forgeOne(forge, chain, maxLen) {
  const s = forge.state;
  const pool = remaining(forge);
  if (pool.length === 0) return false;
  let candidates = pool;
  if (maxLen) {
    const exact = pool.filter((w) => w.length === maxLen);
    if (exact.length > 0) candidates = exact;
  }
  let pick = candidates[candidates.length - 1];
  if (chain && s.temperedLetter) {
    pick = candidates.find((w) => w.includes(s.temperedLetter))
      || pool.find((w) => w.includes(s.temperedLetter))
      || pick;
  }
  return forge.submitWord(pick).ok;
}

export function stageShot(name, forge) {
  const s = forge.state;
  if (name === 'start') {
    return { entry: [] }; // phase stays 'title'
  }
  forge.start();
  if (name === 'play') {
    forgeOne(forge, false, 4);
    forgeOne(forge, true, 4);
    forgeOne(forge, true, 5);
    s.heat = 64;
    if (s.phase === 'levelup') { s.phase = 'play'; s.target = s.levelScore + 80; }
    const next = remaining(forge).find((w) => w.includes(s.temperedLetter)) || remaining(forge)[0] || '';
    return { entry: indexesFor(s.rack, next, 3) };
  }
  if (name === 'forge') {
    forgeOne(forge, false, 4);
    forgeOne(forge, true, 4);
    forgeOne(forge, true, 4);
    forgeOne(forge, true, 4);
    s.heat = 82;
    if (s.phase === 'levelup') { s.phase = 'play'; s.target = s.levelScore + 80; }
    return { entry: [], pop: s.lastGain };
  }
  // end: a real run that cools off.
  forgeOne(forge, false);
  forgeOne(forge, true);
  forgeOne(forge, true);
  forgeOne(forge, false);
  if (s.phase === 'levelup') forge.nextLevel();
  forgeOne(forge, false);
  forgeOne(forge, true);
  let guard = 0;
  while (s.phase === 'play' && guard++ < 500) forge.tick(1);
  return { entry: [] };
}
