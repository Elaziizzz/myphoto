import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { toPhoto } from '../lib/photo.js';

const MIN = 5;
const MAX = 10;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export default function Camera({ shots, setShots, onBack, onDone }) {
  const video = useRef(null);
  const run = useRef(0); // naik = batalkan hitung mundur yang sedang jalan
  const [facing, setFacing] = useState('user');
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
  const [timer, setTimer] = useState(3);
  const [count, setCount] = useState(0);
  const [busy, setBusy] = useState(false);
  const [flash, setFlash] = useState(0);

  useEffect(() => {
    let stream;
    let dead = false;
    setReady(false);
    setError('');
    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: facing, width: { ideal: 1920 }, height: { ideal: 1440 } },
          audio: false,
        });
        if (dead) return stream.getTracks().forEach((t) => t.stop());
        video.current.srcObject = stream;
        await video.current.play();
        if (!dead) setReady(true);
      } catch {
        if (!dead) setError('Kamera tidak bisa dibuka. Izinkan akses kamera dan buka lewat Chrome/Safari, bukan browser di dalam WhatsApp/Instagram.');
      }
    })();
    return () => {
      dead = true;
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [facing]);

  useEffect(() => () => { run.current++; }, []);

  async function shoot(times) {
    const me = ++run.current;
    setBusy(true);
    for (let i = 0; i < times; i++) {
      for (let n = timer; n > 0; n--) {
        setCount(n);
        await sleep(1000);
        if (run.current !== me) return;
      }
      setCount(0);
      const v = video.current;
      if (!v?.videoWidth) break;
      const photo = toPhoto(v, v.videoWidth, v.videoHeight, facing === 'user');
      setShots((s) => (s.length < MAX ? [...s, photo] : s));
      setFlash((f) => f + 1);
      await sleep(700);
      if (run.current !== me) return;
    }
    setBusy(false);
  }

  function stop() {
    run.current++;
    setCount(0);
    setBusy(false);
  }

  const full = shots.length >= MAX;

  return (
    <div>
      <h2>Ambil foto <motion.span key={shots.length} className="pill" initial={{ scale: 1.6 }} animate={{ scale: 1 }}>{shots.length}/10</motion.span></h2>
      <p className="sub">Minimal 5 foto. Kurang cocok? Hapus lalu ulang.</p>

      <div className={`camera ${busy ? 'live' : ''}`}>
        <video ref={video} autoPlay playsInline muted className={facing === 'user' ? 'mirror' : ''} />
        <AnimatePresence>
          {count > 0 && (
            <motion.div key={count} className="count" initial={{ scale: 2.4, opacity: 0, rotate: -20 }} animate={{ scale: 1, opacity: 1, rotate: 0 }} exit={{ scale: 0.4, opacity: 0 }}>
              {count}
            </motion.div>
          )}
        </AnimatePresence>
        {flash > 0 && <motion.div key={flash} className="flash" initial={{ opacity: 1 }} animate={{ opacity: 0 }} transition={{ duration: 0.45 }} />}
      </div>
      {error && <p className="msg">{error}</p>}

      <div className="row">
        <select value={timer} onChange={(e) => setTimer(+e.target.value)} disabled={busy} aria-label="Timer">
          {[3, 5, 10].map((t) => <option key={t} value={t}>Timer {t} dtk</option>)}
        </select>
        <button className="btn" disabled={busy} onClick={() => setFacing((f) => (f === 'user' ? 'environment' : 'user'))}>🔄 Balik kamera</button>
      </div>
      <div className="row">
        <motion.button whileTap={{ scale: 0.9 }} className="btn primary" disabled={busy || full || !ready} onClick={() => shoot(1)}>📷 Jepret</motion.button>
        <motion.button whileTap={{ scale: 0.9 }} className="btn" disabled={!busy && (full || !ready)} onClick={() => (busy ? stop() : shoot(Math.min(5, MAX - shots.length)))}>
          {busy ? '⏹ Stop' : '⚡ Auto 5x'}
        </motion.button>
      </div>

      <div className="grid">
        <AnimatePresence mode="popLayout">
          {shots.map((s) => (
            <motion.div layout key={s.id} className="thumb" initial={{ y: -220, scale: 1.8, rotate: 12, opacity: 0 }} animate={{ y: 0, scale: 1, rotate: 0, opacity: 1 }} exit={{ scale: 0, rotate: -25 }} transition={{ type: 'spring', stiffness: 220, damping: 22 }}>
              <img src={s.url} alt="hasil jepretan" />
              <button className="del" disabled={busy} aria-label="Hapus foto" onClick={() => setShots((all) => all.filter((x) => x.id !== s.id))}>×</button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <div className="row">
        <button className="btn" onClick={onBack}>Keluar</button>
        <button className="btn primary" disabled={busy || shots.length < MIN} onClick={onDone}>Pilih foto →</button>
      </div>
    </div>
  );
}
