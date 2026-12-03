// input.js — keyboard controls. Pointer input (tile clicks, buttons)
// is wired in main.js; this module turns key presses into game verbs.
export function createInput(handlers) {
  function onKeydown(event) {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const key = event.key;
    if (/^[a-zA-Z]$/.test(key)) {
      handlers.onLetter(key.toUpperCase());
      event.preventDefault();
    } else if (key === 'Backspace') {
      handlers.onBackspace();
      event.preventDefault();
    } else if (key === 'Enter') {
      handlers.onSubmit();
      event.preventDefault();
    } else if (key === ' ') {
      handlers.onShuffle();
      event.preventDefault();
    } else if (key === 'Escape') {
      handlers.onClearOrPause();
      event.preventDefault();
    }
  }
  window.addEventListener('keydown', onKeydown);
  return {
    dispose() { window.removeEventListener('keydown', onKeydown); },
  };
}

// 'P' toggles pause; it is also a letter, so main.js decides: a P
// press pauses only when the entry is empty or the game is paused.
export function isPauseKey(event) {
  return event.key === 'p' || event.key === 'P';
}
