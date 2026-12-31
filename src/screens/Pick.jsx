import { AnimatePresence, motion } from 'motion/react';

export default function Pick({ shots, picked, setPicked, onBack, onDone }) {
  const toggle = (id) =>
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : p.length < 3 ? [...p, id] : p));

  return (
    <div>
      <h2>Pilih 3 foto <span className="pill">{picked.length}/3</span></h2>
      <p className="sub">Urutan klik = urutan dari atas ke bawah.</p>
      <div className="grid two">
        {shots.map((s, i) => {
          const order = picked.indexOf(s.id);
          return (
            <motion.button
              key={s.id}
              className={`thumb ${order > -1 ? 'on' : ''}`}
              onClick={() => toggle(s.id)}
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: order > -1 ? 0.93 : 1, rotate: order > -1 ? (order - 1) * 3 : 0 }}
              transition={{ delay: i * 0.04 }}
              whileTap={{ scale: 0.86 }}
              aria-pressed={order > -1}
            >
              <img src={s.url} alt={`foto ${i + 1}`} />
              <AnimatePresence>
                {order > -1 && (
                  <motion.span className="badge" initial={{ scale: 0, rotate: -180 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0 }}>
                    {order + 1}
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          );
        })}
      </div>
      <div className="row">
        <button className="btn" onClick={onBack}>Foto lagi</button>
        <button className="btn primary" disabled={picked.length !== 3} onClick={onDone}>Cetak strip ✨</button>
      </div>
    </div>
  );
}
