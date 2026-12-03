// render.js — builds the page and paints every screen from forge
// state. Drawing only: it reads state, never changes the rules.
import { BASE_POINTS } from './forge.js';

const ANVIL_SVG = `
<svg class="anvil-art" width="300" height="92" viewBox="0 0 300 92" aria-hidden="true">
  <path d="M18 22 L118 22 L150 34 L258 34 L282 26 L258 44 L150 44 L138 58 L138 70 L162 70 L162 82 L60 82 L60 70 L84 70 L84 58 L70 44 L30 36 Z" fill="#5a4632" stroke="#2e1d12" stroke-width="3"/>
  <path d="M18 22 L118 22 L150 34 L258 34 L282 26 L262 40 L150 40 L118 28 L30 28 Z" fill="#8a6a45"/>
  <ellipse cx="150" cy="86" rx="110" ry="5" fill="rgba(0,0,0,0.4)"/>
</svg>`;

function el(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text != null) node.textContent = text;
  return node;
}

function hudBox(label, id, extraCls) {
  const box = el('div', 'hud-box' + (extraCls ? ' ' + extraCls : ''));
  box.append(el('div', 'label', label));
  const value = el('div', 'value');
  value.id = id;
  box.append(value);
  return box;
}

export function buildLayout(root) {
  const stage = el('div', 'stage');
  const embers = el('div', 'embers');
  for (let i = 0; i < 22; i++) {
    const dot = el('div', 'ember-dot');
    const size = 4 + (i % 5) * 2;
    dot.style.width = size + 'px';
    dot.style.height = size + 'px';
    dot.style.left = ((i * 47) % 100) + '%';
    dot.style.animationDuration = 5 + (i % 7) + 's';
    dot.style.animationDelay = (-i * 0.9) + 's';
    embers.append(dot);
  }
  stage.append(embers);

  const hud = el('div', 'hud');
  const logo = el('div', 'logo');
  logo.innerHTML = 'LETTER<span class="forge-word">FORGE</span>';
  hud.append(logo);
  hud.append(hudBox('Level', 'hud-level'));
  hud.append(hudBox('Score', 'hud-score'));
  hud.append(hudBox('Chain', 'hud-chain', 'chain-box'));
  hud.append(el('div', 'hud-spacer'));
  const pauseBtn = el('button', 'icon-btn', '❚❚ Pause');
  pauseBtn.id = 'btn-pause';
  const muteBtn = el('button', 'icon-btn', 'Sound: On');
  muteBtn.id = 'btn-mute';
  hud.append(pauseBtn, muteBtn);
  stage.append(hud);

  const heatWrap = el('div', 'heat-wrap');
  const heatLabel = el('div', 'heat-label');
  heatLabel.append(el('span', '', 'Forge heat — forge words to stoke it'));
  const heatPct = el('span', '', '100%');
  heatPct.id = 'heat-pct';
  heatLabel.append(heatPct);
  const heatBar = el('div', 'heat-bar');
  const heatFill = el('div', 'heat-fill');
  heatFill.id = 'heat-fill';
  heatBar.append(heatFill);
  heatWrap.append(heatLabel, heatBar);
  stage.append(heatWrap);
  root.append(stage);
  return { stage };
}

// The play area and the four overlays, appended to the stage.
export function buildPlayArea(refs) {
  const play = el('div', 'play-area');
  const anvilSide = el('div', 'anvil-side');

  const zone = el('div', 'anvil-zone');
  zone.id = 'anvil-zone';
  const entryRow = el('div', 'entry-row');
  entryRow.id = 'entry-row';
  zone.append(entryRow);
  const anvilHolder = el('div');
  anvilHolder.innerHTML = ANVIL_SVG;
  zone.append(anvilHolder);
  anvilSide.append(zone);

  const rack = el('div', 'rack');
  rack.id = 'rack';
  anvilSide.append(rack);

  const actions = el('div', 'actions');
  const forgeBtn = el('button', 'btn btn-forge', 'FORGE');
  forgeBtn.id = 'btn-forge';
  const clearBtn = el('button', 'btn btn-small', 'Clear');
  clearBtn.id = 'btn-clear';
  const shuffleBtn = el('button', 'btn btn-small', 'Shuffle');
  shuffleBtn.id = 'btn-shuffle';
  const hintBtn = el('button', 'btn btn-small', 'Hint −8 heat');
  hintBtn.id = 'btn-hint';
  actions.append(forgeBtn, clearBtn, shuffleBtn, hintBtn);
  anvilSide.append(actions);

  const hintLine = el('div', 'controls-hint');
  hintLine.innerHTML = 'Click tiles or <b>type letters</b> · <b>Enter</b> forges · <b>Backspace</b> undoes · <b>Space</b> shuffles · <b>P</b> pauses';
  anvilSide.append(hintLine);
  play.append(anvilSide);

  const side = el('div', 'side-panel');
  side.append(el('h3', '', 'Forged words'));
  const found = el('div', 'found-list');
  found.id = 'found-list';
  side.append(found);
  const wordsLeft = el('div', 'words-left');
  wordsLeft.id = 'words-left';
  side.append(wordsLeft);
  const message = el('div', 'message');
  message.id = 'message';
  side.append(message);
  play.append(side);

  refs.stage.append(play);
  return refs;
}

function overlayCard(id, titleHtml) {
  const overlay = el('div', 'overlay hidden');
  overlay.id = id;
  const card = el('div', 'card');
  if (titleHtml) {
    const h = el('h1', 'game-title');
    h.innerHTML = titleHtml;
    card.append(h);
  }
  overlay.append(card);
  return { overlay, card };
}

export function buildOverlays(refs) {
  // Title screen: pitch, how-to-play, start.
  const title = overlayCard('ov-title', 'LETTER<span class="gold">FORGE</span>');
  title.card.append(el('p', 'pitch', 'Forge words on the anvil before the fire dies.'));
  const howto = el('div', 'howto');
  howto.append(el('h2', '', 'How to play'));
  const list = el('ul');
  const rules = [
    'You get <b>7 letter tiles</b>. Click tiles or type to build a word of <b>3+ letters</b>, then press <b>Enter</b> or FORGE.',
    'A word counts if it is in the word list and fits your tiles. Longer words score far more: 3=10, 4=25, 5=50, 6=90, 7=150.',
    'The <span class="gold-word">gold tempered tile</span> is the twist: after each word, one tile turns gold. Your next word <b>must include that letter</b> to grow your chain multiplier up to ×5 — miss it and the combo crashes to ×1.',
    'The <b>heat bar</b> is your clock: it drains constantly and every forged word stokes it back up. Hit the level target before it empties.',
    'Controls: <b>type / click</b> letters · <b>Enter</b> forge · <b>Backspace</b> undo · <b>Space</b> shuffle · <b>P</b> pause.',
  ];
  for (const r of rules) {
    const li = el('li');
    li.innerHTML = r;
    list.append(li);
  }
  howto.append(list);
  title.card.append(howto);
  const startBtn = el('button', 'big-btn', 'START FORGING');
  startBtn.id = 'btn-start';
  title.card.append(startBtn);
  const bestLine = el('div', 'best-line');
  bestLine.id = 'title-best';
  title.card.append(bestLine);
  refs.stage.append(title.overlay);

  // Level-up banner.
  const up = overlayCard('ov-levelup');
  const upTitle = el('h2', 'screen-title', 'LEVEL FORGED!');
  up.card.append(upTitle);
  const upSub = el('p', 'sub');
  upSub.id = 'levelup-sub';
  up.card.append(upSub);
  const upGrid = el('div', 'results-grid');
  upGrid.id = 'levelup-grid';
  up.card.append(upGrid);
  const nextBtn = el('button', 'big-btn', 'NEXT LEVEL');
  nextBtn.id = 'btn-next';
  up.card.append(nextBtn);
  refs.stage.append(up.overlay);

  // Game over / results.
  const over = overlayCard('ov-over');
  over.card.append(el('h2', 'screen-title', 'THE FORGE WENT COLD'));
  const rank = el('div', 'rank-title');
  rank.id = 'over-rank';
  over.card.append(rank);
  const overGrid = el('div', 'results-grid');
  overGrid.id = 'over-grid';
  over.card.append(overGrid);
  const againBtn = el('button', 'big-btn', 'FORGE AGAIN');
  againBtn.id = 'btn-again';
  over.card.append(againBtn);
  const overBest = el('div', 'best-line');
  overBest.id = 'over-best';
  over.card.append(overBest);
  refs.stage.append(over.overlay);

  // Pause.
  const pause = overlayCard('ov-pause');
  pause.card.append(el('h2', 'screen-title', 'PAUSED'));
  pause.card.append(el('p', 'sub', 'The coals wait for you.'));
  const resumeBtn = el('button', 'big-btn', 'RESUME');
  resumeBtn.id = 'btn-resume';
  pause.card.append(resumeBtn);
  refs.stage.append(pause.overlay);
  return refs;
}

export function showOverlay(refs, id) {
  for (const ov of refs.stage.querySelectorAll('.overlay')) {
    ov.classList.toggle('hidden', ov.id !== id);
  }
}

// Projected points for the word currently on the anvil.
export function projectedPoints(forge, entryWord) {
  const s = forge.state;
  if (entryWord.length < 3) return 0;
  const base = BASE_POINTS[entryWord.length] || 10;
  const chained = s.tempered >= 0 && entryWord.includes(s.temperedLetter);
  return base * (chained ? s.combo : 1);
}

// Paint the whole play screen from forge state + the current entry
// (entry = array of rack indexes the player has picked).
export function renderPlay(refs, forge, entry) {
  const s = forge.state;
  const q = (id) => refs.stage.querySelector('#' + id);
  q('hud-level').textContent = String(s.level);
  q('hud-score').innerHTML = `${s.score} <small>· level ${s.levelScore}/${s.target}</small>`;
  const chainBox = q('hud-chain').parentElement;
  q('hud-chain').textContent = '×' + s.combo + (s.chain > 0 ? ` (${s.chain})` : '');
  chainBox.classList.toggle('hot', s.combo >= 3);
  renderHeat(refs, forge);

  // Entry slots.
  const entryWord = entry.map((i) => s.rack[i]).join('');
  const row = q('entry-row');
  row.replaceChildren();
  for (let i = 0; i < 7; i++) {
    const slot = el('div', 'entry-slot' + (i < entry.length ? ' filled' : ''), i < entry.length ? s.rack[entry[i]] : '·');
    row.append(slot);
  }

  // Rack tiles.
  const rack = q('rack');
  rack.replaceChildren();
  s.rack.forEach((ch, i) => {
    const tile = el('div', 'tile' + (i === s.tempered ? ' tempered' : '') + (entry.includes(i) ? ' used' : ''));
    tile.dataset.index = String(i);
    tile.setAttribute('role', 'button');
    tile.setAttribute('aria-label', 'letter ' + ch + (i === s.tempered ? ', tempered' : ''));
    if (i === s.tempered) tile.append(el('span', 'tag', 'TEMPERED'));
    tile.append(document.createTextNode(ch));
    rack.append(tile);
  });

  // Forge button shows what the current word would earn.
  const pts = projectedPoints(forge, entryWord);
  const forgeBtn = q('btn-forge');
  forgeBtn.textContent = pts > 0 ? `FORGE +${pts}` : 'FORGE';
  forgeBtn.disabled = entryWord.length < 3 || s.phase !== 'play';

  // Found words, longest first.
  const found = q('found-list');
  found.replaceChildren();
  const sorted = [...s.found].sort((a, b) => b.length - a.length || (a < b ? -1 : 1));
  for (const w of sorted) found.append(el('span', 'found-chip' + (w.length >= 6 ? ' long' : ''), w));
  if (sorted.length === 0) found.append(el('span', 'found-chip', '— none yet —'));
  q('words-left').innerHTML = `<b>${s.wordsLeft}</b> words still hiding in this rack`;

  const msg = q('message');
  if (s.message) {
    msg.textContent = s.message.text;
    msg.className = 'message ' + s.message.kind;
  } else {
    msg.textContent = s.tempered >= 0
      ? `Chain it: your next word needs the gold ${s.temperedLetter}.`
      : 'Forge any word to light the chain.';
    msg.className = 'message info';
  }
}

export function renderHeat(refs, forge) {
  const s = forge.state;
  const fill = refs.stage.querySelector('#heat-fill');
  const pct = refs.stage.querySelector('#heat-pct');
  fill.style.width = Math.max(0, Math.min(100, s.heat)) + '%';
  fill.classList.toggle('low', s.heat < 30);
  pct.textContent = Math.round(s.heat) + '%';
}

function resultCell(label, value) {
  const cell = el('div', 'result-cell');
  cell.append(el('div', 'label', label));
  cell.append(el('div', 'value', String(value)));
  return cell;
}

export function renderLevelup(refs, forge) {
  const s = forge.state;
  refs.stage.querySelector('#levelup-sub').textContent =
    `Level ${s.level} complete — ${s.levelScore} points hammered out. The next rack burns faster.`;
  const grid = refs.stage.querySelector('#levelup-grid');
  grid.replaceChildren(
    resultCell('Score', s.score),
    resultCell('Words forged', s.allFound.length),
    resultCell('Best word', s.bestWord || '—'),
  );
}

export function renderOver(refs, forge, best) {
  const s = forge.state;
  refs.stage.querySelector('#over-rank').textContent = 'Rank: ' + forge.rankTitle();
  const grid = refs.stage.querySelector('#over-grid');
  grid.replaceChildren(
    resultCell('Final score', s.score),
    resultCell('Level reached', s.level),
    resultCell('Words forged', s.allFound.length),
    resultCell('Best word', s.bestWord || '—'),
    resultCell('Accuracy', Math.round(forge.accuracy() * 100) + '%'),
    resultCell('Best chain', '×' + s.maxCombo),
  );
  refs.stage.querySelector('#over-best').textContent =
    s.score >= best && s.score > 0 ? 'A new personal best — the smiths will sing of it.' : `Personal best: ${best}`;
}

export function renderTitleBest(refs, best) {
  refs.stage.querySelector('#title-best').textContent =
    best > 0 ? `Personal best: ${best} points` : 'Your first shift at the forge — good luck, smith.';
}

// Floating "+150 ×3" over the anvil after a successful forge.
// With { static: true } it stays put (screenshot scenes).
export function popScore(refs, gain, opts) {
  const zone = refs.stage.querySelector('#anvil-zone');
  const pop = el('div', 'score-pop', `+${gain.points}` + (gain.multiplier > 1 ? ` ×${gain.multiplier}` : ''));
  if (opts && opts.static) {
    pop.style.animation = 'none';
    pop.style.opacity = '1';
    pop.style.transform = 'translateY(-24px) scale(1.05)';
  } else {
    setTimeout(() => pop.remove(), 1450);
  }
  zone.append(pop);
}

export function shakeEntry(refs) {
  const row = refs.stage.querySelector('#entry-row');
  row.classList.remove('shake');
  void row.offsetWidth; // restart the animation
  row.classList.add('shake');
}

export function pulseHeat(refs) {
  const fill = refs.stage.querySelector('#heat-fill');
  fill.classList.add('pulse');
  setTimeout(() => fill.classList.remove('pulse'), 260);
}
