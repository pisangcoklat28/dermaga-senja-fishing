// DERMAGA SENJA state machine: title -> aim -> charging -> flight -> waiting
// -> fight -> catch, with note/shop/ledger around the three rounds.
// Pure logic (no DOM) so bots can sweep whole days headlessly.
import { CASTS_PER_ROUND, KOPI_PRICE, ORDER_MULTIPLIER, ROUNDS, START_WALLET_RB, STRONG_LINE_PRICE, TARGET_RB, ZONES } from './config.js';
import { BAITS, BUYERS, SPECIES, baitById, speciesById } from './species.js';
import { intRange, mulberry32, range, shuffled, weightedPick } from './random.js';

export function createWorld(seed = 12) {
  const rng = mulberry32(seed);
  const buyers = shuffled(rng, BUYERS).slice(0, ROUNDS * 2);
  const orders = [];
  for (let r = 0; r < ROUNDS; r++) {
    for (let k = 0; k < 2; k++) {
      const b = buyers[r * 2 + k];
      orders.push({ round: r, buyer: b.name, species: b.species, request: b.request, done: false, paid: 0 });
    }
  }
  const baitStock = {};
  for (const b of BAITS) baitStock[b.id] = b.stock;
  return {
    seed, rng, phase: 'title', time: 0, round: 0,
    castsLeft: CASTS_PER_ROUND, wallet: START_WALLET_RB, earned: 0,
    baitStock, baitIndex: 0, zoneIndex: 1,
    orders, log: [], cues: [], splashes: [],
    power: 0, castX: 900, castFraction: 0.5, flightT: 0,
    bobber: { x: 900, y: 336, dip: 0 },
    fish: null, fishX: 1100, fishY: 540, fishDir: -1,
    waitStage: 'approach', waitT: 0, dipsLeft: 0, dipT: 0, gapT: 0, strikeWindow: 0,
    fight: null, noteText: '', noteT: 0, lastCatch: null,
    strongLine: false, kopi: false, holding: false, frozen: false,
    stats: { casts: 0, catches: 0, snaps: 0, steals: 0, scares: 0 },
  };
}

export const currentOrders = (w) => w.orders.filter((o) => o.round === w.round);
export const ordersDone = (w) => w.orders.filter((o) => o.done).length;
export const totalBait = (w) => BAITS.reduce((sum, b) => sum + w.baitStock[b.id], 0);
export const selectedBait = (w) => BAITS[w.baitIndex];
export const selectedZone = (w) => ZONES[w.zoneIndex];
const cue = (w, name) => w.cues.push(name);
const splash = (w, x, y, n = 14) => {
  for (let i = 0; i < n; i++) {
    w.splashes.push({ x, y, vx: range(w.rng, -70, 70), vy: range(w.rng, -190, -60), life: range(w.rng, 0.35, 0.7) });
  }
};

function rollFish(w) {
  const zone = selectedZone(w).id;
  const bait = selectedBait(w);
  const pool = SPECIES.filter((s) => s.zones.includes(zone));
  const species = weightedPick(w.rng, pool, (s) => {
    let weight = s.weight * (bait.boosts[s.id] ?? 1);
    if (w.round === 2 && s.dusk) weight *= s.dusk;
    if (s.rare) weight *= 1 + w.castFraction * 0.9;
    if (s.fight >= 4) weight *= 0.7 + w.castFraction * 0.3;
    return weight;
  });
  return { species, kg: range(w.rng, species.kg[0], species.kg[1]) };
}

function showNote(w, text, sound) {
  w.phase = 'note';
  w.noteText = text;
  w.noteT = 1.9;
  if (sound) cue(w, sound);
}

function advanceAfterCast(w) {
  w.fish = null;
  w.fight = null;
  if (w.castsLeft > 0 && totalBait(w) > 0) w.phase = 'aim';
  else if (w.round < ROUNDS - 1) { w.phase = 'shop'; cue(w, 'coin'); }
  else { w.phase = 'ledger'; cue(w, w.earned >= TARGET_RB ? 'win' : 'lose'); }
}

function startCast(w) {
  const bait = selectedBait(w);
  if (w.baitStock[bait.id] <= 0) {
    // Trap guard: never soft-lock in charging with an empty bait pouch.
    w.phase = 'aim';
    w.noteText = 'Umpan itu habis — ganti umpan (1/2/3).';
    w.noteT = 1.9;
    cue(w, 'scare');
    return;
  }
  w.baitStock[bait.id] -= 1;
  w.castsLeft -= 1;
  w.stats.casts += 1;
  w.castFraction = w.power;
  w.castX = 520 + w.power * 660;
  w.flightT = 0;
  w.phase = 'flight';
  cue(w, 'cast');
}

function beginWaiting(w) {
  w.fish = rollFish(w);
  w.phase = 'waiting';
  w.waitStage = 'approach';
  w.waitT = range(w.rng, 1.6, 4.2);
  w.dipsLeft = intRange(w.rng, 1, 3);
  w.bobber = { x: w.castX, y: 336, dip: 0 };
  w.fishX = Math.min(1240, w.castX + 260);
  w.fishY = selectedZone(w).baitY;
  w.fishDir = -1;
  splash(w, w.castX, 336, 10);
  cue(w, 'plop');
}

function beginFight(w) {
  const { species, kg } = w.fish;
  w.phase = 'fight';
  w.fight = {
    distance: 0.55 + w.castFraction * 0.4,
    tension: 0.25,
    stamina: 0.55 + species.fight * 0.22 + kg * 0.06,
    staminaMax: 0.55 + species.fight * 0.22 + kg * 0.06,
    stage: 'calm',
    stageT: range(w.rng, 1.1, 2.0),
  };
  splash(w, w.bobber.x, 336, 18);
  cue(w, 'hook');
}

function landCatch(w) {
  const { species, kg } = w.fish;
  let value = Math.max(1, Math.round(species.price * kg));
  const order = currentOrders(w).find((o) => !o.done && o.species === species.id);
  let orderPaid = 0;
  if (order) {
    value = Math.round(value * ORDER_MULTIPLIER);
    order.done = true;
    order.paid = value;
    orderPaid = value;
  }
  w.wallet += value;
  w.earned += value;
  w.stats.catches += 1;
  const entry = { species: species.id, kg, value, round: w.round, order: order ? order.buyer : null };
  w.log.push(entry);
  w.lastCatch = { ...entry, orderPaid };
  w.phase = 'catch';
  splash(w, 430, 400, 22);
  cue(w, 'catch');
  if (order) cue(w, 'coin');
}

export function handleAction(w, action) {
  if (action.startsWith('bait')) {
    if (w.phase === 'aim') w.baitIndex = Number(action.slice(4));
    return;
  }
  if (action.startsWith('zone')) {
    if (w.phase === 'aim') w.zoneIndex = Number(action.slice(4));
    return;
  }
  if (action === 'up' || action === 'down') {
    if (w.phase === 'aim') {
      const d = action === 'up' ? -1 : 1;
      w.zoneIndex = Math.max(0, Math.min(ZONES.length - 1, w.zoneIndex + d));
    }
    return;
  }
  if (action.startsWith('buy')) {
    if (w.phase === 'shop') buyRow(w, Number(action.slice(3)));
    return;
  }
  if (action === 'release') {
    w.holding = false;
    if (w.phase === 'charging') startCast(w);
    return;
  }
  if (action !== 'press') return;
  w.holding = true;
  switch (w.phase) {
    case 'title': w.phase = 'aim'; cue(w, 'start'); break;
    case 'aim': w.phase = 'charging'; w.power = 0; break;
    case 'waiting':
      if (w.waitStage === 'strike') beginFight(w);
      else {
        w.stats.scares += 1;
        splash(w, w.bobber.x, 336, 12);
        showNote(w, 'Terlalu cepat! Ikan kabur kaget.', 'scare');
      }
      break;
    case 'catch': advanceAfterCast(w); break;
    case 'shop': nextRound(w); break;
    case 'ledger': Object.assign(w, createWorld(w.seed)); break;
    default: break;
  }
}

export function buyRow(w, row) {
  if (row < 3) {
    const bait = BAITS[row];
    if (w.wallet >= bait.price) { w.wallet -= bait.price; w.baitStock[bait.id] += 1; cue(w, 'coin'); }
  } else if (row === 3) {
    if (!w.strongLine && w.wallet >= STRONG_LINE_PRICE) { w.wallet -= STRONG_LINE_PRICE; w.strongLine = true; cue(w, 'coin'); }
  } else if (row === 4) {
    if (!w.kopi && w.wallet >= KOPI_PRICE) { w.wallet -= KOPI_PRICE; w.kopi = true; cue(w, 'coin'); }
  }
}

function nextRound(w) {
  w.round += 1;
  w.castsLeft = CASTS_PER_ROUND;
  w.phase = totalBait(w) > 0 ? 'aim' : 'shop';
  if (w.phase === 'shop' && w.round >= ROUNDS - 1 && totalBait(w) === 0) {
    // No bait at all on the last round: close the day instead of looping.
    if (w.wallet < BAITS[0].price) { w.phase = 'ledger'; cue(w, w.earned >= TARGET_RB ? 'win' : 'lose'); }
  }
  cue(w, 'start');
}

function stepWaiting(w, dt) {
  const baitY = selectedZone(w).baitY;
  if (w.waitStage === 'approach') {
    w.fishX += (w.castX - w.fishX) * Math.min(1, dt * 0.9);
    w.fishY += (baitY - w.fishY) * Math.min(1, dt * 2);
    w.waitT -= dt;
    if (w.waitT <= 0) { w.waitStage = 'nibble'; w.dipT = 0; w.gapT = range(w.rng, 0.4, 0.8); }
  } else if (w.waitStage === 'nibble') {
    if (w.dipT > 0) {
      w.dipT -= dt;
      w.bobber.dip = 0.45 * Math.sin(Math.PI * Math.max(0, 1 - w.dipT / 0.28));
      if (w.dipT <= 0) {
        w.bobber.dip = 0;
        w.dipsLeft -= 1;
        if (w.dipsLeft <= 0) {
          w.waitStage = 'strike';
          w.strikeWindow = (w.fish.species.rare ? 0.46 : 0.62) + (w.kopi ? 0.16 : 0);
          w.bobber.dip = 1;
          splash(w, w.bobber.x, 336, 16);
          cue(w, 'strike');
        } else w.gapT = range(w.rng, 0.55, 1.15);
      }
    } else {
      w.gapT -= dt;
      if (w.gapT <= 0) { w.dipT = 0.28; cue(w, 'nibble'); }
    }
  } else if (w.waitStage === 'strike') {
    w.strikeWindow -= dt;
    if (w.strikeWindow <= 0) {
      w.stats.steals += 1;
      w.bobber.dip = 0;
      showNote(w, 'Umpan dicuri! Ikan pergi kenyang.', 'steal');
    }
  }
}

function stepFight(w, dt) {
  const f = w.fight;
  const species = w.fish.species;
  f.stageT -= dt;
  if (f.stageT <= 0) {
    if (f.stage === 'calm') { f.stage = 'telegraph'; f.stageT = 0.45; }
    else if (f.stage === 'telegraph') {
      f.stage = 'surge';
      f.stageT = range(w.rng, 0.8, 1.35) * (0.8 + species.fight * 0.09);
      splash(w, w.fishX, 336, 14);
      cue(w, 'surge');
    } else { f.stage = 'calm'; f.stageT = range(w.rng, 1.1, 2.0); }
  }
  if (w.holding) {
    f.distance -= 0.14 * (f.stamina <= 0 ? 1.5 : 1) * dt;
    const heat = (f.stage === 'surge' ? 0.60 : 0.18) * (0.75 + species.fight * 0.11) * (w.strongLine ? 0.68 : 1);
    f.tension += heat * dt;
    f.stamina -= 0.085 * (1 + f.tension) * dt;
  } else {
    f.tension -= 0.75 * dt;
    f.stamina -= 0.085 * (1 + f.tension) * 0.25 * dt;
    if (f.stage === 'surge') f.distance += 0.07 * dt;
  }
  f.tension = Math.max(0, f.tension);
  f.distance = Math.min(1, f.distance);
  // Fish position follows distance: near the dock when reeled in.
  w.fishX = 430 + f.distance * 700;
  w.fishY = selectedZone(w).baitY - 30 + Math.sin(w.time * 3) * 10;
  w.fishDir = -1;
  w.bobber.x = w.fishX;
  w.bobber.y = 336;
  if (f.tension >= 1) {
    w.stats.snaps += 1;
    cue(w, 'snap');
    showNote(w, 'Senar putus! Ikan lepas di depan mata.', null);
  } else if (f.distance <= 0.02 || f.stamina <= 0) {
    landCatch(w);
  }
}

export function stepWorld(w, dt) {
  w.time += dt;
  for (const s of w.splashes) { s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 520 * dt; s.life -= dt; }
  w.splashes = w.splashes.filter((s) => s.life > 0);
  if (w.frozen) return;
  if (w.phase === 'aim' && w.noteT > 0) w.noteT -= dt;
  switch (w.phase) {
    case 'charging':
      w.power += dt / 1.15;
      if (w.power >= 1) { w.power = 1; startCast(w); }
      break;
    case 'flight': {
      w.flightT += dt / 0.85;
      const t = Math.min(1, w.flightT);
      w.bobber.x = 392 + (w.castX - 392) * t;
      w.bobber.y = 318 + (336 - 318) * t - Math.sin(Math.PI * t) * 150;
      if (t >= 1) beginWaiting(w);
      break;
    }
    case 'waiting': stepWaiting(w, dt); break;
    case 'fight': stepFight(w, dt); break;
    case 'note':
      w.noteT -= dt;
      if (w.noteT <= 0) advanceAfterCast(w);
      break;
    default: break;
  }
}

export { baitById, speciesById };
