// DERMAGA SENJA — shared constants for the logical 1280x720 field.
export const W = 1280;
export const H = 720;
export const SURFACE_Y = 336;
export const TARGET_RB = 330;
export const START_WALLET_RB = 30;
export const CASTS_PER_ROUND = 6;
export const ROUNDS = 3;
export const STRONG_LINE_PRICE = 40;
export const KOPI_PRICE = 25;
export const ORDER_MULTIPLIER = 1.6;

export const ZONES = [
  { id: 'dangkal', label: 'Dangkal', baitY: 428, top: 344, bottom: 472 },
  { id: 'tengah', label: 'Tengah', baitY: 540, top: 472, bottom: 592 },
  { id: 'dalam', label: 'Dalam', baitY: 648, top: 592, bottom: 712 },
];

export const ROUND_INFO = [
  {
    name: 'Pagi', clock: '06.10', sunY: 150, sun: '#ffd98a',
    sky: ['#2e4a7a', '#e8a56b', '#f7d9a0'], water: ['#2f7d8c', '#123c4a'],
    hill: '#3d5a52', bank: '#2c4a3e',
  },
  {
    name: 'Siang', clock: '12.40', sunY: 92, sun: '#fff3b0',
    sky: ['#3a7bd5', '#8ec9e8', '#dff2f2'], water: ['#35a0a8', '#14505e'],
    hill: '#4a7a5e', bank: '#35684c',
  },
  {
    name: 'Senja', clock: '17.50', sunY: 268, sun: '#ffb347',
    sky: ['#33254f', '#b3506e', '#f0915c'], water: ['#2a5f74', '#0e2c3d'],
    hill: '#3a2f4a', bank: '#26343a',
  },
];

export const INK = {
  panel: 'rgba(18,28,38,0.88)',
  edge: '#d9a45b',
  text: '#f5eedd',
  muted: '#b9c4c9',
  gold: '#f2c14e',
  danger: '#e5534b',
  good: '#7fc97f',
};
export const FONT = '"Segoe UI", system-ui, sans-serif';
export const rp = (n) => `Rp${n}rb`;
