// Mouse and keyboard: pointer position in the 1280x720 logical field, held sweep keys, and one-shot actions.
import { FIELD } from './config.js';

export function createInput(canvas) {
  const state = { x: 0, y: 0, mouseDown: false, space: false, actions: [] };

  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / FIELD.width, rect.height / FIELD.height);
    const offsetX = (rect.width - FIELD.width * scale) / 2;
    const offsetY = (rect.height - FIELD.height * scale) / 2;
    state.x = (event.clientX - rect.left - offsetX) / scale;
    state.y = (event.clientY - rect.top - offsetY) / scale;
  }

  canvas.addEventListener('pointermove', toLogical);
  canvas.addEventListener('pointerdown', (event) => {
    toLogical(event);
    state.mouseDown = true;
    state.actions.push({ type: 'click', x: state.x, y: state.y });
    event.preventDefault();
  });
  window.addEventListener('pointerup', () => {
    state.mouseDown = false;
  });
  window.addEventListener('blur', () => {
    state.mouseDown = false;
    state.space = false;
  });
  window.addEventListener('keydown', (event) => {
    if (event.repeat && event.code !== 'ArrowUp' && event.code !== 'ArrowDown') return;
    if (event.code === 'Space') {
      state.space = true;
      state.actions.push({ type: 'confirm' });
    } else {
      state.actions.push({ type: 'key', code: event.code, shift: event.shiftKey });
    }
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.code)) event.preventDefault();
  });
  window.addEventListener('keyup', (event) => {
    if (event.code === 'Space') state.space = false;
  });
  canvas.addEventListener('wheel', (event) => {
    state.actions.push({ type: 'key', code: event.deltaY > 0 ? 'ArrowDown' : 'ArrowUp', shift: false });
    event.preventDefault();
  }, { passive: false });
  return {
    state,
    sweeping: () => state.mouseDown || state.space,
    takeActions() {
      const list = state.actions;
      state.actions = [];
      return list;
    },
  };
}
