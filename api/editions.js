// Node.js function: daftar edisi frame. Ubah di sini untuk atur urutan, nama, dan label.
const EDITIONS = [
  { id: 'newyear', name: 'New Year 2027', tag: 'LIMITED', until: '2027-01-31' },
  { id: 'doom', name: 'Avengers : Doomsday', tag: 'LIMITED' },
  { id: 'film', name: 'Vintage Film 35mm', tag: 'NEW' },
  { id: 'newspaper', name: 'The Daily Vintage', tag: 'NEW' },
  { id: 'polaroid', name: 'Sky Gingham', tag: 'NEW' },
  { id: 'sunset', name: 'Sunset Tape 80s', tag: 'NEW' },
  { id: 'classic', name: 'Classic White' },
  { id: 'y2k', name: 'Y2K Pink' },
];

export default function handler(req, res) {
  const today = new Date().toISOString().slice(0, 10);
  res.setHeader('Cache-Control', 's-maxage=300');
  res.status(200).json(EDITIONS.filter((e) => !e.until || today <= e.until));
}
