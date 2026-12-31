import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import confetti from 'canvas-confetti';
import { FILTERS, applyFilter } from '../lib/filter.js';
import { STRIP_W, STRIP_H, drawStrip, loadThemeAssets, toDouble } from '../lib/templates.js';
import { fileToImage } from '../lib/photo.js';

const toBlob = (canvas) => new Promise((r) => canvas.toBlob(r, 'image/jpeg', 0.92));

function download(blob, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}

export default function Result({ photos, editions, themeId, onTheme, onBack, onRestart }) {
  const [filter, setFilter] = useState(1);
  const [layout, setLayout] = useState('strip');
  const [caption, setCaption] = useState('our moments');
  const [overlay, setOverlay] = useState(null);
  const [out, setOut] = useState(null); // { url, blob }
  const [msg, setMsg] = useState('');
  const filtered = useRef({});

  useEffect(() => {
    confetti({ particleCount: 160, spread: 90, origin: { y: 0.7 }, disableForReducedMotion: true });
  }, []);

  useEffect(() => {
    let dead = false;
    setOut(null);
    (async () => {
      filtered.current[filter] ??= Promise.all(photos.map((p) => applyFilter(p, filter))).catch(() => {
        delete filtered.current[filter];
        setMsg('Filter gagal dimuat, dipakai warna asli.');
        return photos;
      });
      const [list, assets] = await Promise.all([
        filtered.current[filter],
        loadThemeAssets(themeId),
      ]);
      const strip = drawStrip({ photos: list, themeId, caption, overlay, assets });
      const canvas = layout === 'double' ? toDouble(strip) : strip;
      const blob = await toBlob(canvas);
      if (!dead) setOut({ blob, url: canvas.toDataURL('image/jpeg', 0.8) });
    })();
    return () => { dead = true; };
    // photos sengaja tidak dipantau: tetap sama selama layar ini terbuka
  }, [filter, layout, caption, overlay, themeId]);

  async function pickOverlay(e) {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    try {
      const img = await fileToImage(file);
      if (img.naturalWidth * 3 !== img.naturalHeight) return setMsg(`Frame harus PNG transparan ukuran ${STRIP_W}×${STRIP_H}.`);
      setMsg('');
      setOverlay(img);
    } catch {
      setMsg('File frame tidak bisa dibaca.');
    }
  }

  async function save() {
    const file = new File([out.blob], `myphoto-${Date.now()}.jpg`, { type: 'image/jpeg' });
    const mobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || navigator.maxTouchPoints > 1;
    if (mobile && navigator.canShare?.({ files: [file] })) {
      try {
        setMsg('Pilih "Simpan Gambar" atau Galeri/Foto di menu yang muncul.');
        await navigator.share({ files: [file] });
        return;
      } catch (e) {
        if (e.name === 'AbortError') return;
      }
    }
    download(out.blob, file.name);
    setMsg('Tersimpan. Cek folder Download / Galeri.');
  }

  async function pdf() {
    setMsg('Menyiapkan PDF…');
    try {
      const res = await fetch('/api/print', { method: 'POST', headers: { 'Content-Type': 'image/jpeg' }, body: out.blob });
      if (!res.ok) throw new Error();
      download(await res.blob(), `myphoto-${layout}.pdf`);
      setMsg('PDF siap cetak sudah diunduh.');
    } catch {
      setMsg('PDF belum bisa dibuat (server tidak merespons). Simpan JPG dulu ya.');
    }
  }

  return (
    <div>
      <h2>Hasil kamu ✨</h2>
      <div className="printer">
        <div className="slot" />
        <div className="paper">
          {out ? (
            <motion.img
              key={`${themeId}-${layout}`}
              src={out.url}
              alt="strip foto"
              className={layout}
              initial={{ y: '-100%' }}
              animate={{ y: 0 }}
              transition={{ duration: 1.6, ease: [0.25, 0.8, 0.35, 1] }}
            />
          ) : <div className="loader" />}
        </div>
      </div>

      <div className="chips">
        {editions.map((e) => <button key={e.id} className={e.id === themeId ? 'on' : ''} onClick={() => onTheme(e.id)}>{e.name}</button>)}
      </div>
      <div className="chips">
        {FILTERS.map((f) => <button key={f.id} className={f.id === filter ? 'on' : ''} onClick={() => setFilter(f.id)}>{f.name}</button>)}
      </div>
      <div className="row">
        <select value={layout} onChange={(e) => setLayout(e.target.value)} aria-label="Layout">
          <option value="strip">1 strip (2×6 inci)</option>
          <option value="double">Dobel 4R (4×6 inci)</option>
        </select>
        <input value={caption} maxLength={24} onChange={(e) => setCaption(e.target.value)} aria-label="Tulisan" />
      </div>
      <div className="row">
        <label className="btn">
          {overlay ? 'Ganti frame PNG' : '➕ Frame PNG sendiri'}
          <input type="file" accept="image/png" hidden onChange={pickOverlay} />
        </label>
        {overlay && <button className="btn" onClick={() => setOverlay(null)}>Lepas frame</button>}
      </div>

      <div className="row">
        <motion.button whileTap={{ scale: 0.92 }} className="btn primary shine" disabled={!out} onClick={save}>💾 Simpan ke galeri</motion.button>
      </div>
      <div className="row"><button className="btn" disabled={!out} onClick={pdf}>🖨️ PDF siap cetak</button></div>
      {msg && <p className="msg">{msg}</p>}
      <div className="row">
        <button className="btn" onClick={onBack}>Ganti foto</button>
        <button className="btn" onClick={onRestart}>Ulang dari awal</button>
      </div>
    </div>
  );
}
