[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/suchonamehzabin8-maker/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/suchonamehzabin8-maker/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

# Letterforge

Forge words on a blacksmith's anvil before the forge cools. You get seven letter tiles and a draining heat bar. Every word you forge stokes the fire — and turns one tile gold. Chain words through that tempered letter to grow your combo multiplier, or watch it crash back to ×1.

## How to play

1. Click letter tiles (or type letters) to build a word of 3 or more letters.
2. Press Enter or the FORGE button to strike it on the anvil.
3. A word counts if it is in the game's word list and can be built from your tiles, each tile used at most once.
4. Reach the level's target score before the heat bar empties to advance. If the heat hits zero below target, the forge goes cold and the run ends.

## The tempered letter (the twist)

After every forged word, one tile turns gold: the **tempered letter**. Your next word must include that letter to keep the chain alive and grow the combo multiplier (×2, ×3, ×4, up to ×5). Forge a word without it and the combo resets to ×1. The gold tile and the chain counter always show what you need.

## Scoring

| Word length | Base points |
| --- | --- |
| 3 letters | 10 |
| 4 letters | 25 |
| 5 letters | 50 |
| 6 letters | 90 |
| 7 letters | 150 |

Base points are multiplied by your current combo. Longer words also add more heat. Each new level raises the target and drains heat faster.

## Controls

- **Mouse / touch:** click tiles to build a word; click a placed letter to remove it.
- **Keyboard:** type letters to place tiles, Backspace removes the last letter, Enter forges, Esc clears (or pauses when the word is empty).
- **Buttons:** FORGE, Clear, Shuffle (reorder tiles), Hint (reveals one possible word, costs heat), Pause, Mute.
- **P** pauses, **M** toggles sound.

The play screen shows how many words your rack still hides. When a rack is exhausted, a fresh rack arrives with a heat bonus. Your final screen awards a smith rank from Apprentice to Forge Legend.

## Run it

```
node serve.ts
```

then open http://localhost:8080 — or simply open `game/index.html` in a browser. No install, no network, no build step. Sound is synthesized with WebAudio and starts after your first click or key press.

## Structure

- `game/src/words.js` — embedded dictionary, rack generation, word validation.
- `game/src/forge.js` — game state, rules, scoring, heat, levels, tempered-letter chain.
- `game/src/render.js` — DOM rendering for every screen.
- `game/src/input.js` — keyboard and pointer input.
- `game/src/audio.js` — WebAudio sound effects.
- `game/src/shots.js` — deterministic screenshot scenes (`?shot=start|play|forge|end&seed=N`).
- `game/src/main.js` — boot, screen flow, timers.
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to the output directory and writes `dossier.json`.
