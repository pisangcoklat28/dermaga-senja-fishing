// Keyboard + mouse translated into world actions. Coordinates arrive in the
// logical 1280x720 field; chip/row regions come from render.js.
import { BAIT_CHIPS, LANJUT_BTN, SHOP_ROWS, ZONE_CHIPS } from './render.js';

const inside = (r, x, y) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;

export function attachInput(canvas, world, act, toLogical) {
  const downKeys = new Set();
  window.addEventListener('keydown', (e) => {
    if (['Space', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault();
    if (e.repeat) return;
    if (e.code === 'Space' || e.code === 'Enter') { downKeys.add(e.code); act('press'); }
    else if (e.code === 'ArrowUp' || e.code === 'KeyW') act('up');
    else if (e.code === 'ArrowDown' || e.code === 'KeyS') act('down');
    else if (e.code === 'Digit1') act('bait0');
    else if (e.code === 'Digit2') act('bait1');
    else if (e.code === 'Digit3') act('bait2');
  });
  window.addEventListener('keyup', (e) => {
    if (e.code === 'Space' || e.code === 'Enter') { downKeys.delete(e.code); act('release'); }
  });
  canvas.addEventListener('pointerdown', (e) => {
    const { x, y } = toLogical(e);
    if (world.phase === 'aim') {
      const bait = BAIT_CHIPS.findIndex((c) => inside(c, x, y));
      if (bait >= 0) { act(`bait${bait}`); return; }
      const zone = ZONE_CHIPS.findIndex((c) => inside(c, x, y));
      if (zone >= 0) { act(`zone${zone}`); return; }
    }
    if (world.phase === 'shop') {
      const row = SHOP_ROWS.findIndex((c) => inside(c, x, y));
      if (row >= 0) { act(`buy${row}`); return; }
      if (!inside(LANJUT_BTN, x, y)) return;
    }
    act('press');
  });
  canvas.addEventListener('pointerup', () => act('release'));
  canvas.addEventListener('pointerleave', () => { if (world.holding) act('release'); });
}
