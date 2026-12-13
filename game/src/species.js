// Species, baits and buyers of the river. Prices are thousands of rupiah per kg.
export const SPECIES = [
  { id: 'sepat', name: 'Sepat', zones: ['dangkal'], kg: [0.05, 0.22], price: 4, fight: 1, weight: 30, colour: '#c9b458', belly: '#efe3ae', len: 54, note: 'Kecil-kecil lincah, langganan air dangkal.' },
  { id: 'nila', name: 'Nila', zones: ['dangkal', 'tengah'], kg: [0.3, 1.3], price: 9, fight: 2, weight: 26, colour: '#7d94a6', belly: '#d7e2e8', len: 92, note: 'Dagingnya manis, favorit warung makan.' },
  { id: 'mas', name: 'Ikan Mas', zones: ['tengah'], kg: [0.5, 2.6], price: 12, fight: 3, weight: 18, colour: '#d99a3d', belly: '#f6d488', len: 118, note: 'Sisik emasnya berkilau kena matahari.' },
  { id: 'lele', name: 'Lele', zones: ['tengah', 'dalam'], kg: [0.4, 3.2], price: 8, fight: 3, weight: 18, colour: '#4c4a55', belly: '#8d8a96', len: 126, dusk: 2.2, note: 'Kumisnya panjang, keluarnya pas gelap.' },
  { id: 'gabus', name: 'Gabus', zones: ['dangkal', 'tengah'], kg: [0.5, 2.1], price: 15, fight: 4, weight: 11, colour: '#5d7350', belly: '#c8cf9e', len: 132, note: 'Pemburu semak, sentakannya galak.' },
  { id: 'patin', name: 'Patin', zones: ['dalam'], kg: [1.0, 5.2], price: 10, fight: 4, weight: 10, colour: '#93a7b8', belly: '#eef3f6', len: 156, note: 'Badan lebar penghuni lubuk dalam.' },
  { id: 'baung', name: 'Baung', zones: ['dalam'], kg: [0.8, 4.0], price: 18, fight: 5, weight: 5, colour: '#6e5540', belly: '#cbb59a', len: 142, dusk: 2.6, rare: true, note: 'Raja dasar sungai, keluarnya senja.' },
  { id: 'belida', name: 'Belida', zones: ['tengah', 'dalam'], kg: [0.6, 2.6], price: 23, fight: 4, weight: 4, colour: '#b8c4cc', belly: '#ffffff', len: 138, rare: true, note: 'Pisau perak, bahan pempek paling dicari.' },
];
export const speciesById = (id) => SPECIES.find((s) => s.id === id);

export const BAITS = [
  { id: 'cacing', name: 'Cacing', price: 2, stock: 9, boosts: {}, blurb: 'Murah, semua ikan mau.' },
  { id: 'pelet', name: 'Pelet', price: 4, stock: 5, boosts: { nila: 1.8, mas: 1.8, sepat: 0.5 }, blurb: 'Nila dan mas doyan sekali.' },
  { id: 'udang', name: 'Udang Hidup', price: 8, stock: 2, boosts: { gabus: 2.0, baung: 2.4, belida: 2.2, sepat: 0.3, nila: 0.6 }, blurb: 'Umpan sultan buat ikan galak.' },
];
export const baitById = (id) => BAITS.find((b) => b.id === id);

export const BUYERS = [
  { name: 'Bu Sari', species: 'mas', request: 'Buat arsik acara keluarga, yang segar ya!' },
  { name: 'Koh Aheng', species: 'gabus', request: 'Gabus besar buat obat, berani bayar lebih.' },
  { name: 'Mbak Rini', species: 'nila', request: 'Nila bakar menu andalan warungku.' },
  { name: 'Pak Haji Umar', species: 'patin', request: 'Patin lubuk dalam, jangan yang kecil.' },
  { name: 'Bu Tini', species: 'lele', request: 'Pecel leleku kehabisan stok, tolong ya.' },
  { name: 'Bang Ompong', species: 'baung', request: 'Baung senja itu mitos, buktikan padaku!' },
  { name: 'Nyai Dasima', species: 'belida', request: 'Belida asli buat pempek kapal selam.' },
  { name: 'Dek Laras', species: 'sepat', request: 'Sepat goreng kering kesukaan bapak.' },
];
