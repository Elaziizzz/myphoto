import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import Home from './screens/Home.jsx';
import Camera from './screens/Camera.jsx';
import Pick from './screens/Pick.jsx';
import Result from './screens/Result.jsx';

const FALLBACK = [
  { id: 'newyear', name: 'New Year 2027', tag: 'LIMITED' },
  { id: 'doom', name: 'Avengers : Doomsday', tag: 'LIMITED' },
  { id: 'film', name: 'Vintage Film 35mm', tag: 'NEW' },
  { id: 'newspaper', name: 'The Daily Vintage', tag: 'NEW' },
  { id: 'polaroid', name: 'Sky Gingham', tag: 'NEW' },
  { id: 'sunset', name: 'Sunset Tape 80s', tag: 'NEW' },
  { id: 'classic', name: 'Classic White' },
  { id: 'y2k', name: 'Y2K Pink' },
];

export default function App() {
  const [screen, setScreen] = useState('home');
  const [editions, setEditions] = useState(FALLBACK);
  const [themeId, setThemeId] = useState('newyear');
  const [shots, setShots] = useState([]);
  const [picked, setPicked] = useState([]);

  useEffect(() => {
    fetch('/api/editions')
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((list) => {
        if (!list.length) return;
        setEditions(list);
        setThemeId((t) => (list.some((e) => e.id === t) ? t : list[0].id));
      })
      .catch(() => {});
  }, []);

  useEffect(() => { window.scrollTo(0, 0); }, [screen]);

  const restart = () => {
    setShots([]);
    setPicked([]);
    setScreen('home');
  };

  const screens = {
    home: (
      <Home
        editions={editions}
        themeId={themeId}
        onTheme={setThemeId}
        onStart={() => setScreen('camera')}
        onUpload={(list) => { setShots(list); setPicked([]); setScreen('pick'); }}
      />
    ),
    camera: (
      <Camera
        shots={shots}
        setShots={setShots}
        onBack={restart}
        onDone={() => { setPicked((p) => p.filter((id) => shots.some((s) => s.id === id))); setScreen('pick'); }}
      />
    ),
    pick: (
      <Pick
        shots={shots}
        picked={picked}
        setPicked={setPicked}
        onBack={() => setScreen('camera')}
        onDone={() => setScreen('result')}
      />
    ),
    result: (
      <Result
        photos={picked.map((id) => shots.find((s) => s.id === id).canvas)}
        editions={editions}
        themeId={themeId}
        onTheme={setThemeId}
        onBack={() => setScreen('pick')}
        onRestart={restart}
      />
    ),
  };

  return (
    <>
      <div className="blobs" aria-hidden="true"><i /><i /><i /></div>
      <header className="brand">my<span>photo</span></header>
      <AnimatePresence mode="wait">
        <motion.main
          key={screen}
          initial={{ opacity: 0, y: 40, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -30, scale: 0.97 }}
          transition={{ duration: 0.35 }}
        >
          {screens[screen]}
        </motion.main>
      </AnimatePresence>
    </>
  );
}
