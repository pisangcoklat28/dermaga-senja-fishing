// Boot, fixed-step 1/60 loop, letterboxed canvas, aria status line.
import { H, W } from './config.js';
import { seedFromQuery } from './random.js';
import { createWorld, handleAction, stepWorld } from './world.js';
import { draw } from './render.js';
import { attachInput } from './input.js';
import { ensureAudio, playCue } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const world = createWorld(seedFromQuery(location.search));
applyShot(world, params.get('shot'));

let view = { scale: 1, ox: 0, oy: 0 };
function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
  const scale = Math.min(canvas.width / W, canvas.height / H);
  view = { scale, ox: (canvas.width - W * scale) / 2, oy: (canvas.height - H * scale) / 2 };
}
window.addEventListener('resize', resize);
resize();

function act(action) {
  ensureAudio();
  handleAction(world, action);
}
attachInput(canvas, world, act, (e) => {
  const rect = canvas.getBoundingClientRect();
  const px = (e.clientX - rect.left) * (canvas.width / rect.width);
  const py = (e.clientY - rect.top) * (canvas.height / rect.height);
  return { x: (px - view.ox) / view.scale, y: (py - view.oy) / view.scale };
});

const PHASE_ID = {
  title: 'Layar judul', aim: 'Pilih umpan dan kedalaman', charging: 'Mengisi tenaga lemparan',
  flight: 'Umpan meluncur', waiting: 'Menunggu ikan', fight: 'Bertarung dengan ikan',
  catch: 'Dapat ikan', note: 'Catatan', shop: 'Toko umpan', ledger: 'Buku hasil sehari',
};
let lastStatus = '';
function updateStatus() {
  const s = `${PHASE_ID[world.phase] ?? world.phase}. Terkumpul Rp${world.earned}rb dari target Rp330rb. ${world.stats.catches} tangkapan.`;
  if (s !== lastStatus) { lastStatus = s; status.textContent = s; }
}

let last = performance.now();
let acc = 0;
function frame(now) {
  acc += Math.min(0.25, (now - last) / 1000);
  last = now;
  const step = 1 / 60;
  while (acc >= step) {
    stepWorld(world, step);
    acc -= step;
  }
  while (world.cues.length) playCue(world.cues.shift());
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#0d1a24';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(view.scale, 0, 0, view.scale, view.ox, view.oy);
  draw(ctx, world);
  updateStatus();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Playtest handle (headless bots drive the real input path, then read this).
window.__dermaga = { world, handleAction, stepWorld };
