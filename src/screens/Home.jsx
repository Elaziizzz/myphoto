import { useState } from 'react';
import { motion } from 'motion/react';
import { THEMES } from '../lib/templates.js';
import { fileToImage, toPhoto } from '../lib/photo.js';

const press = { whileHover: { scale: 1.03 }, whileTap: { scale: 0.94 } };
const swatch = (id) =>
  id === 'doom'
    ? `linear-gradient(180deg, rgba(2,10,6,.25), rgba(3,18,10,.78)), url('/frames/doom-bg.jpg') center/cover`
    : `linear-gradient(160deg, ${THEMES[id].colors.join(',')})`;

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
