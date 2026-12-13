// Screenshot staging (?shot=title|fight|catch|ledger&seed=12): logic frozen,
// water and tails still animate. Each stage shows water, line, fish, a counted
// catch and what the day was worth, per the judging criterion.
import { speciesById } from './species.js';

export function applyShot(w, name) {
  if (!name) return false;
  w.frozen = true;
  w.time = 8.4;
  if (name === 'title') {
    w.phase = 'title';
    w.round = 2; // dusk sells the dock; orders stay visible beside the panel
  } else if (name === 'fight') {
    w.round = 2;
    w.castsLeft = 4;
    w.wallet = 86;
    w.earned = 148;
    w.baitIndex = 2;
    w.baitStock.udang = 1;
    w.zoneIndex = 2;
    w.log = [
      { species: 'nila', kg: 0.92, value: 15, round: 0, order: 'Mbak Rini' },
      { species: 'mas', kg: 1.74, value: 33, round: 0, order: null },
      { species: 'gabus', kg: 1.58, value: 100, round: 1, order: 'Koh Aheng' },
    ];
    w.stats.catches = 3;
    w.orders = [
      { round: 0, buyer: 'Mbak Rini', species: 'nila', request: '', done: true, paid: 15 },
      { round: 0, buyer: 'Bu Sari', species: 'mas', request: '', done: false, paid: 0 },
      { round: 1, buyer: 'Koh Aheng', species: 'gabus', request: '', done: true, paid: 100 },
      { round: 1, buyer: 'Bu Tini', species: 'lele', request: '', done: false, paid: 0 },
      { round: 2, buyer: 'Bang Ompong', species: 'baung', request: '', done: false, paid: 0 },
      { round: 2, buyer: 'Pak Haji Umar', species: 'patin', request: '', done: false, paid: 0 },
    ];
    const species = speciesById('baung');
    w.fish = { species, kg: 2.84 };
    w.fishX = 985;
    w.fishY = 582;
    w.fishDir = -1;
    w.bobber = { x: 985, y: 336, dip: 1 };
    w.holding = false;
    w.fight = { distance: 0.79, tension: 0.58, stamina: 1.83, staminaMax: 2.47, stage: 'surge', stageT: 1 };
    w.phase = 'fight';
  } else if (name === 'catch') {
    w.round = 1;
    w.castsLeft = 3;
    w.wallet = 132;
    w.earned = 176;
    w.baitIndex = 1;
    w.zoneIndex = 1;
    const order = w.orders.find((o) => o.round === 1);
    order.done = true;
    order.paid = 104;
    const sp = speciesById(order.species);
    const entry = { species: sp.id, kg: 1.86, value: 104, round: 1, order: order.buyer };
    w.log = [
      { species: 'nila', kg: 1.05, value: 15, round: 0, order: null },
      { species: 'lele', kg: 2.2, value: 28, round: 0, order: null },
      { species: 'mas', kg: 2.1, value: 29, round: 1, order: null },
      entry,
    ];
    w.stats.catches = 4;
    w.lastCatch = { ...entry, orderPaid: 104 };
    w.phase = 'catch';
  } else if (name === 'ledger') {
    w.round = 2;
    w.castsLeft = 0;
    const rows = [
      { species: 'nila', kg: 1.28, value: 24, round: 0, order: 'Mbak Rini' },
      { species: 'mas', kg: 2.58, value: 68, round: 0, order: 'Bu Sari' },
      { species: 'gabus', kg: 2.08, value: 52, round: 1, order: null },
      { species: 'lele', kg: 3.18, value: 41, round: 1, order: null },
      { species: 'patin', kg: 5.18, value: 112, round: 1, order: 'Pak Haji Umar' },
      { species: 'baung', kg: 3.96, value: 148, round: 2, order: 'Bang Ompong' },
      { species: 'sepat', kg: 0.21, value: 7, round: 2, order: null },
    ];
    w.log = rows;
    w.earned = rows.reduce((sum, r) => sum + r.value, 0);
    w.wallet = 30 + w.earned;
    w.stats.catches = rows.length;
    w.orders = [
      { round: 0, buyer: 'Mbak Rini', species: 'nila', request: '', done: true, paid: 24 },
      { round: 0, buyer: 'Bu Sari', species: 'mas', request: '', done: true, paid: 68 },
      { round: 1, buyer: 'Koh Aheng', species: 'gabus', request: '', done: false, paid: 0 },
      { round: 1, buyer: 'Pak Haji Umar', species: 'patin', request: '', done: true, paid: 112 },
      { round: 2, buyer: 'Bang Ompong', species: 'baung', request: '', done: true, paid: 148 },
      { round: 2, buyer: 'Dek Laras', species: 'sepat', request: '', done: false, paid: 0 },
    ];
    w.phase = 'ledger';
  } else {
    return false;
  }
  return true;
}
