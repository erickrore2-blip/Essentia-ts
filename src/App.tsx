import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { App as CapApp } from '@capacitor/app';
import { AppProvider, useApp, type Route } from './lib/store';
import { TabBar } from './components/ui';
import Splash from './ts-brand/Splash';
import Tabla from './screens/Tabla';
import Ficha from './screens/Ficha';
import Buscar from './screens/Buscar';
import Laboratorio from './screens/Laboratorio';
import Lewis from './screens/Lewis';
import Quiz from './screens/Quiz';
import Mas, { Tool } from './screens/Mas';
import ARView from './screens/AR';

function routeKey(r: Route) { return r.name === 'ficha' ? 'ficha' : r.name === 'tool' ? 'tool-' + r.tool : r.name; }

function Shell() {
  const { tab, stack, pop, setTab, settings, toast } = useApp();
  const [splash, setSplash] = useState(true);
  const endSplash = useCallback(() => setSplash(false), []);
  const scroller = useRef<HTMLDivElement>(null);

  // Botón "atrás" de Android: cierra la pantalla abierta, luego vuelve a la tabla y al final sale.
  const state = useRef({ stack, tab });
  state.current = { stack, tab };
  useEffect(() => {
    const h = CapApp.addListener('backButton', () => {
      const { stack: s, tab: t } = state.current;
      if (s.length) pop(); else if (t !== 'tabla') setTab('tabla'); else CapApp.exitApp();
    });
    return () => { h.then((x) => x.remove()); };
  }, [pop, setTab]);

  useEffect(() => { scroller.current?.scrollTo({ top: 0 }); }, [tab]);

  const base = { tabla: <Tabla />, buscar: <Buscar />, lab: <Laboratorio />, quiz: <Quiz />, mas: <Mas /> }[tab];
  return (
    <MotionConfig reducedMotion={settings.motion ? 'user' : 'always'}>
      <div className="app">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div key={tab} ref={scroller} className="screen" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25, ease: 'easeOut' }}>
            {base}
          </motion.div>
        </AnimatePresence>
        <TabBar />
        <AnimatePresence>
          {stack.map((r, i) => (
            <motion.div key={i + routeKey(r)} className={'screen' + (r.name === 'ficha' ? ' ficha' : r.name === 'ar' ? ' ar' : '')} style={{ background: 'var(--bg)', zIndex: 25 + i, boxShadow: '-8px 0 30px rgba(27,31,59,.12)' }}
              initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', stiffness: 380, damping: 40 }}>
              {r.name === 'ficha' && <Ficha z={r.z} />}
              {r.name === 'lewis' && <Lewis topic={r.topic} />}
              {r.name === 'tool' && <Tool tool={r.tool} />}
              {r.name === 'ar' && <ARView initial={r.key} />}
            </motion.div>
          ))}
        </AnimatePresence>
        <AnimatePresence>
          {toast && <motion.div className="toast" initial={{ opacity: 0, y: 20, x: '-50%' }} animate={{ opacity: 1, y: 0, x: '-50%' }} exit={{ opacity: 0, y: 20, x: '-50%' }}>{toast}</motion.div>}
        </AnimatePresence>
        <AnimatePresence>{splash && <Splash appMark="./brand/essentia-mark.png" tagline="Tabla periódica" version={__APP_VERSION__} colors={['#8B5CF6', '#EC4899', '#22D3EE', '#FBBF24', '#6366F1']} onDone={endSplash}
          wordmark={<span style={{ fontFamily: 'Nunito, sans-serif', fontWeight: 900, fontSize: 40, color: '#1A1F4E' }}>ESSENTIA<span style={{ color: '#D62FD0' }}>-TS</span></span>} />}</AnimatePresence>
        
      </div>
    </MotionConfig>
  );
}

export default function App() {
  return <AppProvider><Shell /></AppProvider>;
}
