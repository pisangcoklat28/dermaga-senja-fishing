// All canvas drawing for DERMAGA SENJA. Hit regions are exported so input
// and renderer share one source of truth for chips and shop rows.
import { H, INK, FONT, ROUND_INFO, SURFACE_Y, TARGET_RB, W, ZONES, rp } from './config.js';
import { BAITS, speciesById } from './species.js';
import { currentOrders, ordersDone, selectedBait, selectedZone } from './world.js';

export const BAIT_CHIPS = BAITS.map((_, i) => ({ x: 14 + i * 168, y: 648, w: 158, h: 56 }));
export const ZONE_CHIPS = ZONES.map((_, i) => ({ x: 540 + i * 128, y: 648, w: 118, h: 56 }));
export const SHOP_ROWS = [252, 312, 372, 432, 492].map((y) => ({ x: 420, y, w: 440, h: 52 }));
export const LANJUT_BTN = { x: 520, y: 556, w: 240, h: 44 };
export const MULAI_BTN = { x: 156, y: 478, w: 360, h: 52 };

const rr = (ctx, x, y, w, h, r) => {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
};
const panel = (ctx, x, y, w, h) => {
  rr(ctx, x, y, w, h, 14);
  ctx.fillStyle = INK.panel;
  ctx.fill();
  ctx.strokeStyle = INK.edge;
  ctx.lineWidth = 2;
  ctx.stroke();
};
const text = (ctx, s, x, y, size, colour = INK.text, align = 'left', weight = 400) => {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.fillStyle = colour;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
};

export function drawFish(ctx, species, x, y, len, dir = 1, t = 0, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  const hgt = len * 0.36;
  const swing = Math.sin(t * 7 + x * 0.01) * len * 0.07;
  // tail
  ctx.fillStyle = species.colour;
  ctx.beginPath();
  ctx.moveTo(-len * 0.42, 0);
  ctx.lineTo(-len * 0.68, -hgt * 0.62 + swing);
  ctx.lineTo(-len * 0.62, swing * 0.4);
  ctx.lineTo(-len * 0.68, hgt * 0.62 + swing);
  ctx.closePath();
  ctx.fill();
  // body
  const grad = ctx.createLinearGradient(0, -hgt / 2, 0, hgt / 2);
  grad.addColorStop(0, species.colour);
  grad.addColorStop(0.65, species.colour);
  grad.addColorStop(1, species.belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(0, 0, len / 2, hgt / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  // dorsal fin + belly arc
  ctx.fillStyle = species.colour;
  ctx.beginPath();
  ctx.moveTo(-len * 0.18, -hgt * 0.42);
  ctx.quadraticCurveTo(len * 0.02, -hgt * 0.85, len * 0.2, -hgt * 0.4);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, hgt * 0.08, len * 0.38, hgt * 0.3, 0, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  // gill + eye + mouth
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.arc(len * 0.24, 0, hgt * 0.34, -1.1, 1.1);
  ctx.stroke();
  ctx.fillStyle = '#14202a';
  ctx.beginPath();
  ctx.arc(len * 0.34, -hgt * 0.12, Math.max(2.5, len * 0.035), 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(len * 0.355, -hgt * 0.16, Math.max(1, len * 0.014), 0, Math.PI * 2);
  ctx.fill();
  if (species.id === 'lele' || species.id === 'baung') {
    ctx.strokeStyle = species.belly;
    ctx.lineWidth = 2;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(len * 0.46, s * hgt * 0.08);
      ctx.quadraticCurveTo(len * 0.62, s * hgt * 0.3, len * 0.72, s * hgt * 0.18 + swing * 0.3);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawScene(ctx, w) {
  const info = ROUND_INFO[w.round];
  const t = w.time;
  // sky
  const sky = ctx.createLinearGradient(0, 0, 0, SURFACE_Y);
  sky.addColorStop(0, info.sky[0]);
  sky.addColorStop(0.62, info.sky[1]);
  sky.addColorStop(1, info.sky[2]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, SURFACE_Y);
  // sun + glow
  const glow = ctx.createRadialGradient(980, info.sunY, 8, 980, info.sunY, 190);
  glow.addColorStop(0, 'rgba(255,220,150,0.75)');
  glow.addColorStop(1, 'rgba(255,220,150,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(760, 0, 440, SURFACE_Y);
  ctx.fillStyle = info.sun;
  ctx.beginPath();
  ctx.arc(980, info.sunY, 40, 0, Math.PI * 2);
  ctx.fill();
  // clouds
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 300 + t * (6 + i * 2)) % 1450) - 90;
    const cy = 52 + (i % 3) * 44;
    for (const [dx, dy, r] of [[0, 0, 34], [38, 6, 26], [-38, 8, 24], [12, -14, 24]]) {
      ctx.beginPath();
      ctx.ellipse(cx + dx, cy + dy, r * 1.5, r * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // hills + far bank
  ctx.fillStyle = info.hill;
  ctx.beginPath();
  ctx.moveTo(0, SURFACE_Y);
  for (let x = 0; x <= W; x += 80) ctx.lineTo(x, 268 - Math.sin(x * 0.006 + 1.2) * 42 - Math.sin(x * 0.017) * 12);
  ctx.lineTo(W, SURFACE_Y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = info.bank;
  ctx.fillRect(0, 306, W, 32);
  // stilt houses + round trees on the far bank
  for (let i = 0; i < 6; i++) {
    const hx = 470 + i * 132;
    ctx.fillStyle = '#5a4030';
    ctx.fillRect(hx, 282, 54, 30);
    ctx.fillStyle = '#3c2a20';
    ctx.beginPath();
    ctx.moveTo(hx - 6, 282); ctx.lineTo(hx + 27, 260); ctx.lineTo(hx + 60, 282); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#3c2a20';
    ctx.lineWidth = 3;
    for (const px of [hx + 6, hx + 46]) { ctx.beginPath(); ctx.moveTo(px, 312); ctx.lineTo(px, 338); ctx.stroke(); }
    ctx.fillStyle = w.round === 2 ? '#ffd98a' : '#20242c';
    ctx.fillRect(hx + 10, 290, 11, 11);
    ctx.fillRect(hx + 33, 290, 11, 11);
    const tx = hx + 92;
    ctx.strokeStyle = '#2e2418';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(tx, 312); ctx.lineTo(tx, 284); ctx.stroke();
    ctx.fillStyle = w.round === 2 ? '#274436' : '#2f6b45';
    for (const [dx, dy, r] of [[0, -18, 27], [-22, -4, 19], [22, -4, 19]]) {
      ctx.beginPath(); ctx.arc(tx + dx, 284 + dy, r, 0, Math.PI * 2); ctx.fill();
    }
  }
  // water cross-section
  const water = ctx.createLinearGradient(0, SURFACE_Y, 0, H);
  water.addColorStop(0, info.water[0]);
  water.addColorStop(1, info.water[1]);
  ctx.fillStyle = water;
  ctx.fillRect(0, SURFACE_Y, W, H - SURFACE_Y);
  // zone bands
  ZONES.forEach((z, i) => {
    ctx.fillStyle = i % 2 ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.07)';
    ctx.fillRect(0, z.top, W, z.bottom - z.top);
  });
  if (w.phase === 'aim' || w.phase === 'charging') {
    const z = selectedZone(w);
    ctx.strokeStyle = INK.gold;
    ctx.lineWidth = 2;
    ctx.setLineDash([9, 7]);
    ctx.strokeRect(430, z.top + 3, 822, z.bottom - z.top - 6);
    ctx.setLineDash([]);
  }
  // sun glitter path
  ctx.fillStyle = 'rgba(255,225,160,0.5)';
  for (let i = 0; i < 42; i++) {
    const gy = SURFACE_Y + 8 + i * 8.5;
    const spread = 26 + i * 2.6;
    const gx = 980 + Math.sin(t * 2.2 + i * 1.7) * spread;
    ctx.fillRect(gx - 14 - (i % 4) * 5, gy, 28 + (i % 4) * 10, 2.4);
  }
  // surface ripples
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 16; i++) {
    const rx = (i * 173 + Math.sin(t + i) * 14 + 1280) % 1280;
    ctx.beginPath();
    ctx.ellipse(rx, SURFACE_Y + 4 + (i % 3) * 5, 26, 3.5, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // lily pads + reeds
  for (const [lx, s] of [[1180, 1], [1128, 0.7], [452, 0.8]]) {
    ctx.fillStyle = '#2f7a4d';
    ctx.beginPath();
    ctx.ellipse(lx + Math.sin(t * 0.8 + lx) * 4, SURFACE_Y + 6, 34 * s, 9 * s, 0, 0.25, Math.PI * 2 - 0.25);
    ctx.lineTo(lx, SURFACE_Y + 6);
    ctx.fill();
    ctx.fillStyle = '#e88bb0';
    ctx.beginPath(); ctx.arc(lx + 8 * s, SURFACE_Y, 5 * s, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = '#2c5f43';
  ctx.lineWidth = 4;
  for (let i = 0; i < 9; i++) {
    const rx = 1218 + i * 7;
    ctx.beginPath();
    ctx.moveTo(rx, SURFACE_Y + 42);
    ctx.quadraticCurveTo(rx + Math.sin(t * 1.4 + i) * 7, SURFACE_Y - 34, rx + Math.sin(t * 1.4 + i) * 13, SURFACE_Y - 74 - (i % 3) * 16);
    ctx.stroke();
  }
  // riverbed, rocks, plants
  ctx.fillStyle = '#17303a';
  ctx.beginPath();
  ctx.moveTo(0, H);
  for (let x = 0; x <= W; x += 64) ctx.lineTo(x, 694 - Math.sin(x * 0.011) * 12);
  ctx.lineTo(W, H);
  ctx.closePath();
  ctx.fill();
  for (let i = 0; i < 12; i++) {
    const rx = 90 + i * 104;
    ctx.fillStyle = i % 2 ? '#2a4750' : '#223c46';
    ctx.beginPath();
    ctx.ellipse(rx, 700 - (i % 3) * 6, 34 + (i % 4) * 9, 15, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(90,180,140,0.75)';
    ctx.lineWidth = 3;
    for (let k = 0; k < 3; k++) {
      ctx.beginPath();
      ctx.moveTo(rx - 14 + k * 14, 700);
      ctx.quadraticCurveTo(rx - 18 + k * 14 + Math.sin(t * 1.6 + i + k) * 8, 664, rx - 12 + k * 14 + Math.sin(t * 1.6 + i + k) * 14, 638 - (k % 2) * 18);
      ctx.stroke();
    }
  }
  // cruising fish shadows
  const shadowSpecies = ['sepat', 'nila', 'mas', 'lele', 'patin', 'gabus'];
  shadowSpecies.forEach((id, i) => {
    const sp = speciesById(id);
    const depth = [428, 500, 540, 600, 648, 470][i];
    const speed = 22 + i * 5;
    const span = 1500;
    let sx = ((i * 263 + t * speed) % span) - 110;
    let dir = 1;
    if (i % 2) { sx = 1390 - ((i * 263 + t * speed) % span); dir = -1; }
    const dark = { ...sp, colour: 'rgba(8,26,34,0.55)', belly: 'rgba(8,26,34,0.35)' };
    drawFish(ctx, dark, sx, depth + Math.sin(t * 1.3 + i * 2) * 8, sp.len * 0.8, dir, t + i);
  });
  for (const z of ZONES) {
    ctx.fillStyle = 'rgba(10,24,32,0.55)';
    rr(ctx, 1178, z.top + 5, 78, 22, 8);
    ctx.fill();
    text(ctx, z.label, 1248, z.top + 16, 14, 'rgba(245,238,221,0.92)', 'right', 600);
  }
}

function drawDockAndAngler(ctx, w) {
  const t = w.time;
  // posts + planks
  ctx.fillStyle = '#4a3421';
  for (const px of [36, 150, 264, 366]) ctx.fillRect(px, 436, 16, 150);
  for (let i = 0; i < 7; i++) {
    ctx.fillStyle = i % 2 ? '#7a5636' : '#86603c';
    ctx.fillRect(i * 56, 424, 54, 16);
  }
  ctx.fillStyle = '#5f4128';
  ctx.fillRect(0, 438, 386, 5);
  // bucket + tackle box
  ctx.fillStyle = '#b8452f';
  ctx.beginPath();
  ctx.moveTo(112, 392); ctx.lineTo(150, 392); ctx.lineTo(144, 424); ctx.lineTo(118, 424); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#7a2d1d';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(131, 392, 19, Math.PI, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#2f6b5e';
  rr(ctx, 168, 398, 58, 26, 5); ctx.fill();
  ctx.fillStyle = '#245248';
  ctx.fillRect(168, 398, 58, 8);
  ctx.strokeStyle = '#d9a45b';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(197, 398, 13, Math.PI, Math.PI * 2); ctx.stroke();
  // lantern post
  ctx.fillStyle = '#3c2a20';
  ctx.fillRect(365, 300, 8, 124);
  ctx.fillRect(348, 296, 34, 7);
  if (w.round === 2) {
    const glow = ctx.createRadialGradient(369, 322, 4, 369, 322, 92);
    glow.addColorStop(0, 'rgba(255,190,90,0.8)');
    glow.addColorStop(1, 'rgba(255,190,90,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(272, 226, 194, 194);
  }
  rr(ctx, 356, 306, 26, 34, 5);
  ctx.fillStyle = w.round === 2 ? '#ffca6a' : '#8a97a0';
  ctx.fill();
  ctx.strokeStyle = '#3c2a20';
  ctx.lineWidth = 3;
  ctx.stroke();
  // angler (feet at 296,438)
  const lean = w.phase === 'fight' ? 8 : w.phase === 'charging' ? -7 : Math.sin(t * 1.6) * 1.5;
  ctx.strokeStyle = '#33414e';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(296, 382); ctx.lineTo(284, 436); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(296, 382); ctx.lineTo(314, 436); ctx.stroke();
  ctx.fillStyle = '#20242c';
  ctx.fillRect(268, 432, 30, 8);
  ctx.fillRect(302, 432, 30, 8);
  // torso (batik shirt)
  ctx.strokeStyle = '#a8542f';
  ctx.lineWidth = 24;
  ctx.beginPath(); ctx.moveTo(296, 384); ctx.lineTo(302 + lean, 322); ctx.stroke();
  ctx.fillStyle = 'rgba(242,193,78,0.8)';
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(293 + lean * (i / 5) + (i % 2) * 9, 372 - i * 12, 3.4, 0, Math.PI * 2); ctx.fill(); }
  // head + cap
  ctx.fillStyle = '#c98a5a';
  ctx.beginPath(); ctx.arc(306 + lean, 300, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2f6b5e';
  ctx.beginPath(); ctx.arc(306 + lean, 294, 18, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillRect(306 + lean, 290, 30, 6);
  ctx.fillStyle = '#20242c';
  ctx.beginPath(); ctx.arc(315 + lean, 301, 2.4, 0, Math.PI * 2); ctx.fill();
  // arms to rod grip
  const grip = { x: 340 + lean, y: 336 };
  ctx.strokeStyle = '#c98a5a';
  ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(304 + lean, 332); ctx.lineTo(grip.x, grip.y); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(300 + lean, 346); ctx.lineTo(grip.x - 16, grip.y + 14); ctx.stroke();
  // rod: rest tip (392,318), bends back charging, toward fish in fight
  let tip = { x: 392, y: 318 };
  if (w.phase === 'charging') tip = { x: 392 - w.power * 66, y: 318 - w.power * 44 };
  if (w.phase === 'fight' && w.fight) {
    const bend = 26 + w.fight.tension * 34;
    tip = { x: 392 + bend, y: 318 + bend * 0.55 };
  }
  ctx.strokeStyle = '#5a4030';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(grip.x - 24, grip.y + 20);
  ctx.quadraticCurveTo(368 + lean, 322, tip.x, tip.y);
  ctx.stroke();
  ctx.fillStyle = '#d9a45b';
  ctx.beginPath(); ctx.arc(grip.x - 6, grip.y + 16, 8, 0, Math.PI * 2); ctx.fill();
  return tip;
}

function drawLineAndBobber(ctx, w, tip) {
  const active = ['flight', 'waiting', 'fight'].includes(w.phase);
  if (!active) return;
  const target = w.phase === 'fight' ? { x: w.fishX - 30, y: w.fishY } : w.bobber;
  ctx.strokeStyle = 'rgba(245,238,221,0.85)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo((tip.x + target.x) / 2, Math.min(tip.y, target.y) - 26, target.x, target.y);
  ctx.stroke();
  if (w.phase === 'fight') return;
  const dipY = w.bobber.dip * 22;
  // ripples
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  for (let i = 0; i < 3; i++) {
    const rad = 14 + ((w.time * 26 + i * 15) % 44);
    ctx.globalAlpha = 1 - rad / 62;
    ctx.beginPath();
    ctx.ellipse(w.bobber.x, SURFACE_Y + 3, rad, rad * 0.22, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // bobber red/white with antenna
  const by = w.bobber.y + dipY;
  ctx.strokeStyle = '#f5eedd';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(w.bobber.x, by - 4); ctx.lineTo(w.bobber.x, by - 26); ctx.stroke();
  ctx.fillStyle = '#e5534b';
  ctx.beginPath(); ctx.arc(w.bobber.x, by - 28, 4.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(w.bobber.x, by, 11, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f5eedd';
  ctx.beginPath(); ctx.arc(w.bobber.x, by, 11, 0, Math.PI); ctx.fill();
  if (w.phase === 'waiting' && w.waitStage === 'strike') {
    text(ctx, '!', w.bobber.x, by - 72, 44, INK.gold, 'center', 800);
  }
}

function drawHud(ctx, w) {
  rr(ctx, 14, 12, 1252, 54, 14);
  ctx.fillStyle = '#12202c';
  ctx.fill();
  ctx.strokeStyle = INK.edge;
  ctx.lineWidth = 2;
  ctx.stroke();
  const info = ROUND_INFO[w.round];
  text(ctx, 'DERMAGA SENJA', 30, 39, 21, INK.gold, 'left', 800);
  text(ctx, `${info.name} • ${info.clock}`, 242, 39, 18, INK.text, 'left', 600);
  text(ctx, `Lemparan: ${w.castsLeft}`, 382, 39, 18, INK.text);
  text(ctx, `Dompet ${rp(w.wallet)}`, 518, 39, 17, INK.text);
  text(ctx, `Target ${rp(TARGET_RB)}`, 656, 39, 14, INK.muted);
  // progress bar x770 w228
  rr(ctx, 770, 29, 228, 20, 10);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.fill();
  const frac = Math.min(1, w.earned / TARGET_RB);
  if (frac > 0) {
    rr(ctx, 770, 29, Math.max(18, 228 * frac), 20, 10);
    ctx.fillStyle = frac >= 1 ? INK.good : INK.gold;
    ctx.fill();
  }
  text(ctx, rp(w.earned), 1010, 39, 18, INK.gold, 'left', 700);
  text(ctx, `${w.stats.catches} tangkapan`, 1252, 39, 17, INK.muted, 'right');
}

function drawOrders(ctx, w) {
  currentOrders(w).forEach((order, i) => {
    const x = 902;
    const y = 78 + i * 74;
    panel(ctx, x, y, 364, 66);
    const sp = speciesById(order.species);
    drawFish(ctx, sp, x + 46, y + 34, 62, 1, w.time);
    text(ctx, `${order.buyer} mau ${sp.name}`, x + 112, y + 21, 17, INK.text, 'left', 700);
    if (order.done) text(ctx, `Terpenuhi +${rp(order.paid)}`, x + 112, y + 46, 16, INK.good, 'left', 700);
    else text(ctx, 'Bayar 1,6× harga pasar', x + 112, y + 46, 16, INK.gold);
  });
}

function drawChips(ctx, w) {
  BAIT_CHIPS.forEach((chip, i) => {
    const bait = BAITS[i];
    const active = i === w.baitIndex;
    rr(ctx, chip.x, chip.y, chip.w, chip.h, 10);
    ctx.fillStyle = active ? 'rgba(242,193,78,0.92)' : 'rgba(18,28,38,0.82)';
    ctx.fill();
    ctx.strokeStyle = INK.edge;
    ctx.lineWidth = 2;
    ctx.stroke();
    const ink = active ? '#2a1f0e' : INK.text;
    text(ctx, `${i + 1} ${bait.name}`, chip.x + 12, chip.y + 19, 16, ink, 'left', 700);
    text(ctx, `stok ${w.baitStock[bait.id]} • ${rp(bait.price)}`, chip.x + 12, chip.y + 41, 14, active ? '#5a4517' : INK.muted);
  });
  ZONE_CHIPS.forEach((chip, i) => {
    const active = i === w.zoneIndex;
    rr(ctx, chip.x, chip.y, chip.w, chip.h, 10);
    ctx.fillStyle = active ? 'rgba(242,193,78,0.92)' : 'rgba(18,28,38,0.82)';
    ctx.fill();
    ctx.strokeStyle = INK.edge;
    ctx.lineWidth = 2;
    ctx.stroke();
    text(ctx, ZONES[i].label, chip.x + chip.w / 2, chip.y + 20, 16, active ? '#2a1f0e' : INK.text, 'center', 700);
    text(ctx, i === 0 ? '↑ dangkal' : i === 1 ? 'tengah' : '↓ dalam', chip.x + chip.w / 2, chip.y + 41, 13, active ? '#5a4517' : INK.muted, 'center');
  });
  const gear = [w.strongLine ? 'Senar kuat ✓' : null, w.kopi ? 'Kopi ✓' : null].filter(Boolean).join('  ');
  if (gear) text(ctx, gear, 1252, 676, 16, INK.gold, 'right', 700);
}

function promptFor(w) {
  switch (w.phase) {
    case 'aim': return `Pilih umpan (1/2/3) + kedalaman (↑/↓), tahan SPASI untuk lempar — ${selectedBait(w).name} di ${selectedZone(w).label.toLowerCase()}`;
    case 'charging': return 'Lepas untuk melempar! Makin jauh, makin galak ikannya.';
    case 'flight': return 'Umpan meluncur…';
    case 'waiting':
      if (w.waitStage === 'strike') return 'SENTAK SEKARANG! (SPASI / klik)';
      if (w.waitStage === 'nibble') return 'Pelampung goyang kecil… itu cuma gigitan coba-coba. Tahan dulu!';
      return 'Ikan mendekat… jangan sentak sebelum pelampung tenggelam.';
    case 'fight':
      if (w.fight.stage === 'surge') return 'IKAN MELAWAN — LEPAS senar biar tidak putus!';
      if (w.fight.stage === 'telegraph') return 'Ikan bersiap melawan… siap-siap lepas!';
      return 'TAHAN SPASI / klik untuk menggulung senar.';
    case 'catch': return 'Tekan SPASI / klik untuk lanjut.';
    case 'note': return w.noteText;
    default: return '';
  }
}

function drawPrompt(ctx, w) {
  const s = promptFor(w);
  if (!s) return;
  const y = w.phase === 'fight' ? 516 : 584;
  ctx.font = `700 19px ${FONT}`;
  const width = Math.min(1120, ctx.measureText(s).width + 56);
  const gold = w.phase === 'waiting' && w.waitStage === 'strike';
  const danger = w.phase === 'fight' && w.fight.stage === 'surge';
  rr(ctx, 640 - width / 2, y - 24, width, 48, 24);
  ctx.fillStyle = gold ? 'rgba(242,193,78,0.95)' : danger ? 'rgba(229,83,75,0.92)' : 'rgba(18,28,38,0.85)';
  ctx.fill();
  text(ctx, s, 640, y, 19, gold || danger ? '#241a08' : INK.text, 'center', 700);
}

function drawMeters(ctx, w) {
  if (w.phase === 'charging') {
    rr(ctx, 440, 636, 400, 22, 11);
    ctx.fillStyle = 'rgba(18,28,38,0.85)';
    ctx.fill();
    const grad = ctx.createLinearGradient(440, 0, 840, 0);
    grad.addColorStop(0, '#7fc97f');
    grad.addColorStop(0.6, '#f2c14e');
    grad.addColorStop(1, '#e5534b');
    if (w.power > 0) {
      rr(ctx, 443, 639, Math.max(14, 394 * w.power), 16, 8);
      ctx.fillStyle = grad;
      ctx.fill();
    }
    text(ctx, 'TENAGA LEMPARAN', 640, 622, 14, INK.text, 'center', 700);
  }
  if (w.phase === 'fight' && w.fight) {
    panel(ctx, 432, 602, 416, 60);
    text(ctx, 'Tegangan senar', 452, 620, 15, INK.muted);
    rr(ctx, 452, 632, 250, 16, 8);
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.fill();
    const t = w.fight.tension;
    rr(ctx, 452, 632, Math.max(12, 250 * t), 16, 8);
    ctx.fillStyle = t > 0.75 ? INK.danger : t > 0.45 ? INK.gold : INK.good;
    ctx.fill();
    const stam = Math.max(0, Math.round(100 * w.fight.stamina / w.fight.staminaMax));
    text(ctx, `Stamina ikan ${stam}%`, 828, 632, 16, INK.text, 'right', 700);
  }
}

function drawTitle(ctx, w) {
  panel(ctx, 56, 92, 560, 470);
  text(ctx, 'DERMAGA SENJA', 92, 140, 44, INK.gold, 'left', 800);
  text(ctx, 'Pesanan Tiga Pembeli', 92, 178, 22, INK.text, 'left', 600);
  const lines = [
    'Sehari di dermaga sungai: kumpulkan Rp330rb',
    'modal warung dari pagi sampai senja.',
    '• Pilih umpan + kedalaman, tahan untuk melempar.',
    '• Pelampung goyang kecil = jangan sentak!',
    '• Pelampung tenggelam + tanda ! = SENTAK!',
    '• Tahan untuk menggulung, lepas saat ikan melawan.',
    '• Dua pembeli tiap ronde bayar 1,6× harga pasar.',
    'Tiga ronde — Pagi, Siang, Senja — 6 lemparan tiap ronde.',
  ];
  lines.forEach((line, i) => text(ctx, line, 92, 220 + i * 25, 18, i < 2 ? INK.muted : INK.text));
  rr(ctx, MULAI_BTN.x, MULAI_BTN.y, MULAI_BTN.w, MULAI_BTN.h, 12);
  ctx.fillStyle = INK.gold;
  ctx.fill();
  text(ctx, 'MULAI MEMANCING', MULAI_BTN.x + MULAI_BTN.w / 2, MULAI_BTN.y + 27, 21, '#2a1f0e', 'center', 800);
  text(ctx, 'SPASI / Enter / klik', 336, 548, 14, INK.muted, 'center');
}

function drawCatch(ctx, w) {
  const c = w.lastCatch;
  if (!c) return;
  const sp = speciesById(c.species);
  panel(ctx, 390, 150, 500, 330);
  text(ctx, 'DAPAT!', 640, 190, 36, INK.gold, 'center', 800);
  drawFish(ctx, sp, 640, 268, 230, 1, w.time);
  text(ctx, `${sp.name} • ${c.kg.toFixed(2)} kg`, 640, 336, 24, INK.text, 'center', 700);
  text(ctx, sp.note, 640, 368, 16, INK.muted, 'center');
  if (c.order) text(ctx, `${c.order} bayar ${rp(c.value)} (pesanan 1,6×)`, 640, 400, 19, INK.good, 'center', 700);
  else text(ctx, `Terjual di pasar ${rp(c.value)}`, 640, 400, 19, INK.gold, 'center', 700);
  text(ctx, `Buku hasil: ${w.stats.catches} tangkapan • total ${rp(w.earned)}`, 640, 432, 16, INK.muted, 'center');
  text(ctx, 'SPASI / klik untuk lanjut', 640, 460, 14, INK.muted, 'center');
}

function drawShop(ctx, w) {
  panel(ctx, 390, 118, 500, 500);
  text(ctx, 'TOKO UMPAN', 640, 152, 30, INK.gold, 'center', 800);
  text(ctx, `Dompet ${rp(w.wallet)} • Terkumpul ${rp(w.earned)} dari ${rp(TARGET_RB)}`, 640, 188, 17, INK.muted, 'center');
  text(ctx, `Ronde berikutnya: ${ROUND_INFO[w.round + 1]?.name ?? ''} — klik baris untuk membeli`, 640, 216, 15, INK.muted, 'center');
  const rows = [
    ...BAITS.map((b) => ({ label: `${b.name} (stok ${w.baitStock[b.id]})`, sub: b.blurb, price: b.price, owned: false })),
    { label: 'Senar Kuat', sub: 'Tegangan naik jauh lebih lambat.', price: 40, owned: w.strongLine },
    { label: 'Kopi Tubruk', sub: 'Jendela sentak lebih lebar (+0,16 dtk).', price: 25, owned: w.kopi },
  ];
  rows.forEach((row, i) => {
    const r = SHOP_ROWS[i];
    const disabled = row.owned || w.wallet < row.price;
    rr(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fillStyle = disabled ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.12)';
    ctx.fill();
    ctx.strokeStyle = disabled ? 'rgba(217,164,91,0.3)' : INK.edge;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    const ink = disabled ? 'rgba(185,196,201,0.55)' : INK.text;
    text(ctx, row.label, r.x + 16, r.y + 17, 17, ink, 'left', 700);
    text(ctx, row.sub, r.x + 16, r.y + 38, 13.5, disabled ? 'rgba(185,196,201,0.45)' : INK.muted);
    text(ctx, row.owned ? 'SUDAH PUNYA' : rp(row.price), r.x + r.w - 16, r.y + 26, 17, row.owned ? INK.good : INK.gold, 'right', 700);
  });
  rr(ctx, LANJUT_BTN.x, LANJUT_BTN.y, LANJUT_BTN.w, LANJUT_BTN.h, 12);
  ctx.fillStyle = INK.gold;
  ctx.fill();
  text(ctx, 'LANJUT RONDE', 640, LANJUT_BTN.y + 23, 19, '#2a1f0e', 'center', 800);
}

function drawLedger(ctx, w) {
  panel(ctx, 330, 84, 620, 552);
  text(ctx, 'BUKU HASIL SEHARI', 640, 124, 30, INK.gold, 'center', 800);
  const rows = w.log.slice(-9);
  if (rows.length === 0) text(ctx, 'Tidak ada tangkapan hari ini.', 640, 220, 18, INK.muted, 'center');
  rows.forEach((entry, i) => {
    const y = 168 + i * 34;
    const sp = speciesById(entry.species);
    drawFish(ctx, sp, 412, y, 64, 1, w.time);
    text(ctx, `${sp.name} ${entry.kg.toFixed(2)} kg`, 462, y, 17, INK.text);
    text(ctx, entry.order ? `pesanan ${entry.order}` : ROUND_INFO[entry.round].name, 648, y, 15, entry.order ? INK.good : INK.muted);
    text(ctx, rp(entry.value), 910, y, 17, INK.gold, 'right', 700);
  });
  ctx.strokeStyle = INK.edge;
  ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(380, 486); ctx.lineTo(900, 486); ctx.stroke();
  text(ctx, `Pesanan terpenuhi ${ordersDone(w)}/6 • ${w.stats.catches} tangkapan`, 640, 512, 17, INK.muted, 'center');
  text(ctx, `Total terkumpul ${rp(w.earned)} dari target ${rp(TARGET_RB)}`, 640, 542, 20, INK.text, 'center', 700);
  const won = w.earned >= TARGET_RB;
  text(ctx, won ? 'MENANG! Modal warung terkumpul, besok buka!' : 'Belum cukup… sungai masih menyimpan rezeki besok.',
    640, 576, 19, won ? INK.good : INK.danger, 'center', 800);
  text(ctx, 'Tekan SPASI / klik untuk hari baru (seed sama)', 640, 608, 14, INK.muted, 'center');
}

export function draw(ctx, w) {
  ctx.clearRect(0, 0, W, H);
  drawScene(ctx, w);
  const tip = drawDockAndAngler(ctx, w);
  // the fish you are waiting on / fighting
  if ((w.phase === 'waiting' || w.phase === 'fight') && w.fish) {
    const sp = w.fish.species;
    const len = sp.len * (0.8 + Math.min(1, w.fish.kg / 3) * 0.45);
    drawFish(ctx, sp, w.fishX, w.fishY, len, w.fishDir, w.time);
  }
  drawLineAndBobber(ctx, w, tip);
  // splash particles
  ctx.fillStyle = 'rgba(240,250,255,0.9)';
  for (const s of w.splashes) {
    ctx.beginPath();
    ctx.arc(s.x, s.y, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  drawHud(ctx, w);
  if (w.phase !== 'ledger') drawOrders(ctx, w);
  if (!['shop', 'ledger', 'catch', 'fight'].includes(w.phase)) drawChips(ctx, w);
  drawMeters(ctx, w);
  if (w.phase === 'title') drawTitle(ctx, w);
  else if (w.phase === 'catch') drawCatch(ctx, w);
  else if (w.phase === 'shop') drawShop(ctx, w);
  else if (w.phase === 'ledger') drawLedger(ctx, w);
  else drawPrompt(ctx, w);
  if (w.phase === 'aim' && w.noteT > 0) drawPrompt(ctx, { ...w, phase: 'note', noteText: w.noteText });
}
