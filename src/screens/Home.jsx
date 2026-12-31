import { useState } from 'react';
import { motion } from 'motion/react';
import { THEMES } from '../lib/templates.js';
import { fileToImage, toPhoto } from '../lib/photo.js';

const press = { whileHover: { scale: 1.03 }, whileTap: { scale: 0.94 } };
const swatch = (id) => {
  if (id === 'doom') {
    return `linear-gradient(180deg, rgba(2,10,6,.25), rgba(3,18,10,.78)), url('/frames/doom-bg.jpg') center/cover`;
  }
  if (id === 'film') {
    return `radial-gradient(circle at 12% 20%, #f0b24b33 0, transparent 50%), repeating-linear-gradient(0deg, #0000 0 10px, #f0b24b22 10px 12px), linear-gradient(180deg, #1b1512, #0d0a08)`;
  }
  if (id === 'newspaper') {
    return `repeating-linear-gradient(0deg, #0000000a 0 1px, transparent 1px 6px), linear-gradient(160deg, #f3ecdc, #dfd3ba)`;
  }
  if (id === 'polaroid') {
    return `linear-gradient(90deg, #8ec5ff44 50%, transparent 50%) 0 0/12px 12px, linear-gradient(0deg, #8ec5ff44 50%, transparent 50%) 0 0/12px 12px, #eef6ff`;
  }
  if (id === 'sunset') {
    return `linear-gradient(180deg, #1b0836 0%, #6d1861 45%, #e84871 78%, #ff9d4a 100%)`;
  }
  return `linear-gradient(160deg, ${THEMES[id].colors.join(',')})`;
};

export default function Home({ editions, themeId, onTheme, onStart, onUpload }) {
  const [error, setError] = useState('');

  async function upload(e) {
    const files = [...e.target.files].slice(0, 10);
    e.target.value = '';
    const results = await Promise.allSettled(files.map(fileToImage));
    const list = results
      .filter((r) => r.status === 'fulfilled')
      .map((r) => toPhoto(r.value, r.value.naturalWidth, r.value.naturalHeight));
    if (list.length < 3) return setError('Pilih minimal 3 foto (JPG/PNG) ya.');
    onUpload(list);
  }

  return (
    <div className="home">
      <div className="hero-strips" aria-hidden="true">
        {editions.slice(0, 3).map((e, i) => (
          <motion.div
            key={e.id}
            className="mini"
            style={{ background: swatch(e.id) }}
            initial={{ y: -200, opacity: 0, rotate: 0 }}
            animate={{ y: [0, -14, 0], opacity: 1, rotate: (i - 1) * 11 }}
            transition={{
              y: { repeat: Infinity, duration: 3 + i * 0.6, ease: 'easeInOut' },
              default: { type: 'spring', delay: i * 0.15 },
            }}
          >
            <b /><b /><b />
          </motion.div>
        ))}
      </div>

      <h1>
        {'Jepret. Pilih. Simpan.'.split(' ').map((w, i) => (
          <motion.span key={w} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + i * 0.15 }}>
            {w}{' '}
          </motion.span>
        ))}
      </h1>
      <p className="sub">Foto 5–10 kali, pilih 3 terbaik, jadiin strip.</p>

      <h2>Pilih edisi</h2>
      <div className="editions">
        {editions.map((e) => (
          <motion.button
            key={e.id}
            className={`edition ${e.id === themeId ? 'on' : ''}`}
            onClick={() => onTheme(e.id)}
            whileHover={{ y: -6, rotate: -2 }}
            whileTap={{ scale: 0.92 }}
            aria-pressed={e.id === themeId}
          >
            <span className="preview" style={{ background: swatch(e.id) }}><b /><b /><b /></span>
            <span>{e.name}</span>
            {e.tag && <em>{e.tag}</em>}
          </motion.button>
        ))}
      </div>

      <motion.button {...press} className="btn primary shine" onClick={onStart}>📷 Mulai Foto</motion.button>
      <motion.label {...press} className="btn">
        Pakai foto dari galeri
        <input type="file" accept="image/*" multiple hidden onChange={upload} />
      </motion.label>
      {error && <p className="msg">{error}</p>}
    </div>
  );
}
