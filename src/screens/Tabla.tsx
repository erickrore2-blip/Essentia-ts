import { motion } from 'motion/react';
import { useState } from 'react';
import { CATS, ELEMENTS, type CatKey } from '../data/elements';
import { Icon } from '../components/ui';
import { useApp } from '../lib/store';

export default function Tabla() {
  const { push, setTab } = useApp();
  const [fam, setFam] = useState<CatKey | 'all'>('all');
  const [sel, setSel] = useState(8);
  const e = ELEMENTS[sel - 1];
  const cat = CATS[e.c];

  return (
    <>
      <div className="row" style={{ margin: '0 8px 8px' }}>
        <motion.div initial={{ rotate: -90, scale: 0 }} animate={{ rotate: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 16 }}
          style={{ width: 42, height: 42, borderRadius: 14, background: 'var(--primary)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }} aria-hidden="true">
          <motion.span animate={{ rotate: 360 }} transition={{ duration: 12, repeat: Infinity, ease: 'linear' }} style={{ display: 'flex' }}><Icon.atom /></motion.span>
        </motion.div>
        <div style={{ flex: 1 }}>
          <h1 style={{ margin: 0, fontSize: '1.6rem', fontWeight: 700, lineHeight: 1 }}>Essentia Ts</h1>
          <p className="label" style={{ marginTop: 4 }}>Tabla periódica · 118 elementos</p>
        </div>
        <button className="icon-btn" aria-label="Buscar elemento" onClick={() => setTab('buscar')}><Icon.search /></button>
      </div>

      <div className="chips">
        <button className={'chip' + (fam === 'all' ? ' on' : '')} onClick={() => setFam('all')}>Todas</button>
        {(Object.keys(CATS) as CatKey[]).map((k) => (
          <motion.button key={k} className="chip" whileTap={{ scale: 0.94 }} onClick={() => setFam(fam === k ? 'all' : k)}
            style={{ color: CATS[k].fg, background: fam === k ? CATS[k].bg : '#fff', borderColor: fam === k ? CATS[k].fg : 'transparent' }}>{CATS[k].name}</motion.button>
        ))}
      </div>

      <motion.div layout className="card row" style={{ gap: 14 }}>
        <motion.div key={e.z} initial={{ rotateY: 90, opacity: 0 }} animate={{ rotateY: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 22 }}
          style={{ width: 86, height: 92, borderRadius: 18, background: cat.bg, color: cat.fg, padding: '8px 10px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', flexShrink: 0 }}>
          <span style={{ fontSize: '.8rem', fontWeight: 800 }}>{e.z}</span>
          <span className="display" style={{ fontSize: '2.2rem', fontWeight: 700, lineHeight: 1, textAlign: 'center' }}>{e.s}</span>
          <span style={{ fontSize: '.62rem', fontWeight: 800, textAlign: 'center' }}>{e.m}</span>
        </motion.div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <p className="display" style={{ margin: 0, fontSize: '1.35rem', fontWeight: 600 }}>{e.n}</p>
          <p style={{ margin: '2px 0 10px', fontSize: '.8rem', fontWeight: 800, color: cat.fg }}>{cat.name}</p>
          <motion.button whileTap={{ scale: 0.95 }} className="btn primary" style={{ height: 38, fontSize: '.82rem', borderRadius: 12 }} onClick={() => push({ name: 'ficha', z: e.z })}>Ver ficha completa →</motion.button>
        </div>
      </motion.div>

      <p className="legend-hint">{fam === 'all' ? 'Toca un elemento · desliza para ver toda la tabla →' : CATS[fam].info}</p>
      <div className="ptable-wrap">
        <div className="ptable">
          {ELEMENTS.map((el) => {
            const c = CATS[el.c];
            const dim = fam !== 'all' && fam !== el.c;
            const on = el.z === sel;
            return (
              <motion.button key={el.z} className="tile" aria-label={el.n}
                onClick={() => (on ? push({ name: 'ficha', z: el.z }) : setSel(el.z))}
                initial={{ opacity: 0, scale: 0.4, y: 12 }}
                animate={{ opacity: dim ? 0.18 : 1, scale: on ? 1.08 : 1, y: 0 }}
                whileTap={{ scale: 0.9 }}
                transition={{ type: 'spring', stiffness: 380, damping: 22, delay: 0.015 * (el.x + el.y * 2) }}
                style={{ gridColumn: el.x, gridRow: el.y, background: c.bg, color: c.fg, boxShadow: on ? '0 0 0 3px var(--ink)' : 'none', zIndex: on ? 2 : 1 }}>
                <span className="z">{el.z}</span><span className="s">{el.s}</span><span className="n">{el.n}</span>
              </motion.button>
            );
          })}
          <div className="tile" style={{ gridColumn: 3, gridRow: 6, background: CATS.ln.bg, color: CATS.ln.fg, alignItems: 'center', justifyContent: 'center', fontSize: '.62rem', fontWeight: 800 }}>57–71</div>
          <div className="tile" style={{ gridColumn: 3, gridRow: 7, background: CATS.ac.bg, color: CATS.ac.fg, alignItems: 'center', justifyContent: 'center', fontSize: '.62rem', fontWeight: 800 }}>89–103</div>
        </div>
      </div>
      <p className="legend-hint" style={{ textAlign: 'center' }}>Toca dos veces un elemento para abrir su ficha</p>
    </>
  );
}
