// Node.js function: daftar edisi frame. Ubah di sini untuk atur urutan, nama, dan label.
const EDITIONS = [
  { id: 'newyear', name: 'New Year 2027', tag: 'LIMITED', until: '2027-01-31' },
  { id: 'doom', name: 'Hero Night: Doom', tag: 'LIMITED' },
  { id: 'classic', name: 'Classic White' },
  { id: 'y2k', name: 'Y2K Pink' },
];

export default function handler(req, res) {
  const today = new Date().toISOString().slice(0, 10);
  res.setHeader('Cache-Control', 's-maxage=300');
  res.status(200).json(EDITIONS.filter((e) => !e.until || today <= e.until));
}
