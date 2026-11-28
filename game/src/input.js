// Keyboard and mouse, turned into the four things a turkey can do: jump, duck, dash and hide.
// Space / W / Up jump, S / Down duck, Shift dash, E hide; left click jumps, right click ducks.

const JUMP_KEYS = new Set(['Space', 'KeyW', 'ArrowUp']);
const DUCK_KEYS = new Set(['KeyS', 'ArrowDown']);
const DASH_KEYS = new Set(['ShiftLeft', 'ShiftRight']);
const HIDE_KEYS = new Set(['KeyE']);
const CONFIRM_KEYS = new Set(['Space', 'Enter']);

export function createInput(canvas) {
  const held = new Set();
  const state = {
    jump: false,
    jumpPressed: false,
    duck: false,
    dash: false,
    hidePressed: false,
    confirmPressed: false,
    mutePressed: false,
    pointer: { x: 0, y: 0, clicked: false },
  };

  const refresh = () => {
    state.jump = [...JUMP_KEYS].some((k) => held.has(k)) || held.has('Mouse0');
    state.duck = [...DUCK_KEYS].some((k) => held.has(k)) || held.has('Mouse2');
    state.dash = [...DASH_KEYS].some((k) => held.has(k));
  };

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    held.add(event.code);
    if (JUMP_KEYS.has(event.code)) state.jumpPressed = true;
    if (HIDE_KEYS.has(event.code)) state.hidePressed = true;
    if (CONFIRM_KEYS.has(event.code)) state.confirmPressed = true;
    if (event.code === 'KeyM') state.mutePressed = true;
    if (event.code === 'Space' || event.code.startsWith('Arrow')) event.preventDefault();
    refresh();
  });
  window.addEventListener('keyup', (event) => {
    held.delete(event.code);
    refresh();
  });
  window.addEventListener('blur', () => {
    held.clear();
    refresh();
  });

  const toCanvas = (event) => {
    const rect = canvas.getBoundingClientRect();
    state.pointer.x = ((event.clientX - rect.left) / rect.width) * canvas.width;
    state.pointer.y = ((event.clientY - rect.top) / rect.height) * canvas.height;
  };
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());
  canvas.addEventListener('pointerdown', (event) => {
    toCanvas(event);
    held.add(`Mouse${event.button}`);
    if (event.button === 0) {
      state.jumpPressed = true;
      state.pointer.clicked = true;
    }
    refresh();
  });
  window.addEventListener('pointerup', (event) => {
    held.delete(`Mouse${event.button}`);
    refresh();
  });
  canvas.addEventListener('pointermove', toCanvas);

  /** Clears the one-shot presses once a frame has used them. */
  state.endFrame = () => {
    state.jumpPressed = false;
    state.hidePressed = false;
    state.confirmPressed = false;
    state.mutePressed = false;
    state.pointer.clicked = false;
  };
  return state;
}
