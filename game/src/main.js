// main.js — boot, wiring, and the frame loop. The forge holds the
// rules, render.js paints, audio.js sings; this file connects them.
import { createRandom } from './words.js';
import { createForge } from './forge.js';
import { createAudio } from './audio.js';
import { createInput } from './input.js';
import {
  buildLayout, buildPlayArea, buildOverlays, showOverlay,
  renderPlay, renderHeat, renderLevelup, renderOver, renderTitleBest,
  popScore, shakeEntry, pulseHeat,
} from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const BEST_KEY = 'letterforge-best';
function readBest() {
  try { return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0; } catch { return 0; }
}
function saveBest(value) {
  try { window.localStorage.setItem(BEST_KEY, String(value)); } catch { /* storage off: best lasts this visit */ }
}

const root = document.getElementById('app');
const status = document.getElementById('status');
const refs = buildOverlays(buildPlayArea(buildLayout(root)));
const q = (id) => refs.stage.querySelector('#' + id);

const forge = createForge(createRandom(seed));
const audio = createAudio();
let best = readBest();
let entry = []; // rack indexes picked for the current word
let announcedPhase = '';

function entryWord() {
  return entry.map((i) => forge.state.rack[i]).join('');
}

function announce(text) {
  status.textContent = text;
}

function render() {
  renderPlay(refs, forge, entry);
  const phase = forge.state.phase;
  if (phase !== announcedPhase) {
    announcedPhase = phase;
    if (phase === 'title') { renderTitleBest(refs, best); showOverlay(refs, 'ov-title'); }
    else if (phase === 'levelup') { renderLevelup(refs, forge); showOverlay(refs, 'ov-levelup'); }
    else if (phase === 'over') { renderOver(refs, forge, best); showOverlay(refs, 'ov-over'); }
    else if (forge.state.paused) showOverlay(refs, 'ov-pause');
    else showOverlay(refs, '');
  } else if (phase === 'play') {
    showOverlay(refs, forge.state.paused ? 'ov-pause' : '');
  }
}

function pickTile(index) {
  const s = forge.state;
  if (s.phase !== 'play' || s.paused || entry.includes(index) || entry.length >= 7) return;
  entry.push(index);
  audio.pick();
  render();
}

function typeLetter(ch) {
  const s = forge.state;
  if (s.phase === 'play' && !s.paused && ch === 'P' && entry.length === 0) {
    togglePause();
    return;
  }
  if (s.phase !== 'play' || s.paused) return;
  const index = s.rack.findIndex((c, i) => c === ch && !entry.includes(i));
  if (index >= 0) pickTile(index);
}

function backspace() {
  if (entry.length === 0) return;
  entry.pop();
  audio.click();
  render();
}

function clearEntry() {
  entry = [];
  render();
}

function submit() {
  const s = forge.state;
  if (s.phase !== 'play' || s.paused) return;
  const word = entryWord();
  const result = forge.submitWord(word);
  if (result.ok) {
    audio.clank();
    audio.chime(s.combo);
    entry = [];
    render();
    if (s.lastGain) popScore(refs, s.lastGain);
    pulseHeat(refs);
    announce(`${word} forged for ${result.points} points.`);
    if (s.phase === 'levelup') audio.fanfare();
  } else {
    audio.thud();
    render();
    shakeEntry(refs);
    announce(result.reason);
  }
}

function togglePause() {
  const s = forge.state;
  if (s.phase !== 'play') return;
  forge.setPaused(!s.paused);
  audio.click();
  render();
}

function onClearOrPause() {
  if (entry.length > 0) clearEntry();
  else togglePause();
}

function useHint() {
  const word = forge.hint();
  if (word) {
    audio.chime(2);
    entry = [];
    const used = new Set();
    for (const ch of word) {
      const i = forge.state.rack.findIndex((c, j) => c === ch && !used.has(j));
      if (i >= 0) { used.add(i); entry.push(i); }
    }
    announce(`Hint: ${word}`);
  } else {
    audio.thud();
  }
  render();
}

function startRun() {
  audio.unlock();
  audio.fanfare();
  entry = [];
  forge.start();
  announcedPhase = '';
  render();
  announce('The forge is lit. Build a word from your tiles.');
}

function nextLevel() {
  audio.unlock();
  entry = [];
  forge.nextLevel();
  announcedPhase = '';
  render();
}

// ---- wiring ----
q('rack').addEventListener('click', (event) => {
  const tile = event.target.closest('.tile');
  if (tile) pickTile(Number(tile.dataset.index));
});
q('btn-forge').addEventListener('click', submit);
q('btn-clear').addEventListener('click', clearEntry);
q('btn-shuffle').addEventListener('click', () => { forge.shuffleRack(); entry = []; audio.click(); render(); });
q('btn-hint').addEventListener('click', useHint);
q('btn-pause').addEventListener('click', togglePause);
q('btn-resume').addEventListener('click', togglePause);
q('btn-start').addEventListener('click', startRun);
q('btn-again').addEventListener('click', startRun);
q('btn-next').addEventListener('click', nextLevel);
q('btn-mute').addEventListener('click', () => {
  audio.setMuted(!audio.isMuted());
  q('btn-mute').textContent = audio.isMuted() ? 'Sound: Off' : 'Sound: On';
});
createInput({
  onLetter: typeLetter,
  onBackspace: backspace,
  onSubmit: () => {
    const s = forge.state;
    if (s.phase === 'title' || s.phase === 'over') startRun();
    else if (s.phase === 'levelup') nextLevel();
    else submit();
  },
  onShuffle: () => { if (forge.state.phase === 'play') { forge.shuffleRack(); entry = []; render(); } },
  onClearOrPause,
});

// ---- frame loop: heat drains in real time ----
let lastTime = performance.now();
function frame(now) {
  const dt = Math.min(0.25, (now - lastTime) / 1000);
  lastTime = now;
  if (!shot) {
    const wentCold = forge.tick(dt);
    if (forge.state.phase === 'play') renderHeat(refs, forge);
    if (wentCold) {
      audio.cold();
      if (forge.state.score > best) { best = forge.state.score; saveBest(best); }
      announcedPhase = '';
      render();
      announce('The forge went cold. Final score ' + forge.state.score + '.');
    }
  }
  requestAnimationFrame(frame);
}

// ---- boot: title screen, or a staged screenshot scene ----
if (shot) {
  const staged = stageShot(shot, forge);
  entry = staged.entry || [];
  if (forge.state.phase === 'over' && forge.state.score > best) best = forge.state.score;
  render();
  if (staged.pop) popScore(refs, staged.pop, { static: true });
  requestAnimationFrame(() => requestAnimationFrame(() => { window.__shotReady = true; }));
} else {
  render();
}
requestAnimationFrame(frame);
