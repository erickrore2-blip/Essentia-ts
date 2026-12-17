import { motion, AnimatePresence } from 'motion/react';
import { useState } from 'react';
import { CATS, ELEMENTS, subscript } from '../data/elements';
import { MOLECULES, VALENCE, molKey } from '../data/lewis';
import { Bohr, Confetti, LewisView } from '../components/ui';
import { useApp } from '../lib/store';

const PAL: [string, string, string][] = [['H', '#EEF0F6', '#1B1F3B'], ['C', '#2E3248', '#FFFFFF'], ['N', '#2F5BD3', '#FFFFFF'], ['O', '#D63B40', '#FFFFFF'], ['F', '#B9E6A1', '#1F4D0B'], ['S', '#F5D547', '#4A3B00'], ['Cl', '#1E8F50', '#FFFFFF'], ['Na', '#7C3AED', '#FFFFFF']];
const CHALLENGES = ['H2O1', 'H3N1', 'C1O2', 'C1H4', 'N2', 'Cl1Na1', 'C1H1N1'];
const SHELL_CAP = [2, 8, 8, 2];

export default function Laboratorio() {
  const [mode, setMode] = useState<'atom' | 'mol'>('atom');
  return (
    <>
      <h1 className="title">Laboratorio</h1>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, background: '#E6E8F4', padding: 5, borderRadius: 16, position: 'relative' }}>
        {(['atom', 'mol'] as const).map((m) => (
          <button key={m} onClick={() => setMode(m)} style={{ position: 'relative', height: 42, borderRadius: 12, fontSize: '.9rem', fontWeight: 800, color: mode === m ? 'var(--primary-ink)' : 'var(--muted)' }}>
            {mode === m && <motion.span layoutId="lab-seg" style={{ position: 'absolute', inset: 0, background: '#fff', borderRadius: 12, boxShadow: '0 2px 8px rgba(27,31,59,.1)' }} transition={{ type: 'spring', stiffness: 500, damping: 36 }} />}
            <span style={{ position: 'relative' }}>{m === 'atom' ? 'Construir átomo' : 'Formar moléculas'}</span>
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={mode} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.22 }}>
          {mode === 'atom' ? <AtomBuilder /> : <MoleculeBuilder />}
        </motion.div>
      </AnimatePresence>
    </>
  );
}

function AtomBuilder() {
  const { settings, push } = useApp();
  const [p, setP] = useState(6); const [n, setN] = useState(6); const [e, setE] = useState(6);
  const el = ELEMENTS[p - 1]; const cat = CATS[el.c];
  const q = p - e;
  const shells: number[] = []; let left = e;
  for (const cap of SHELL_CAP) { if (left <= 0) break; const k = Math.min(cap, left); shells.push(k); left -= k; }
  const charge = q === 0 ? 'Átomo neutro' : q > 0 ? `Ion positivo (catión) ${q}+` : `Ion negativo (anión) ${-q}−`;
  const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
  const rows = [
    { k: 'Protones', v: p, color: '#E5484D', set: (d: number) => setP(clamp(p + d, 1, 20)), tip: 'Cambian el elemento' },
    { k: 'Neutrones', v: n, color: '#6B7280', set: (d: number) => setN(clamp(n + d, 0, 24)), tip: 'Cambian el isótopo' },
    { k: 'Electrones', v: e, color: '#4F46E5', set: (d: number) => setE(clamp(e + d, 0, 20)), tip: 'Cambian la carga' },
  ];
  return (
    <>
      <motion.button layout className="card row" style={{ marginTop: 12, gap: 14, width: '100%', textAlign: 'left' }} onClick={() => push({ name: 'ficha', z: p })}>
        <AnimatePresence mode="popLayout">
          <motion.div key={p} initial={{ scale: 0, rotate: -180 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0, opacity: 0 }} transition={{ type: 'spring', stiffness: 300, damping: 18 }}
            style={{ width: 76, height: 82, borderRadius: 18, background: cat.bg, color: cat.fg, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <span className="display" style={{ fontSize: '2.1rem', fontWeight: 700, lineHeight: 1 }}>{el.s}</span>
            <span style={{ fontSize: '.7rem', fontWeight: 800, marginTop: 4 }}>Z = {p}</span>
          </motion.div>
        </AnimatePresence>
        <div style={{ minWidth: 0 }}>
          <p className="display" style={{ margin: 0, fontSize: '1.3rem', fontWeight: 600 }}>{el.n}-{p + n}</p>
          <motion.p key={charge} initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ margin: '2px 0 0', fontSize: '.82rem', fontWeight: 800, color: q === 0 ? 'var(--ok-ink)' : '#B42318' }}>{charge}</motion.p>
          <p className="label" style={{ marginTop: 4 }}>Los protones deciden qué elemento es · toca para ver su ficha</p>
        </div>
      </motion.button>
      <div className="card" style={{ display: 'flex', justifyContent: 'center', padding: 10 }}>
        <Bohr shells={shells.length ? shells : [0]} p={p} n={n} size={230} spin={settings.motion} />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 12 }}>
        {rows.map((r) => (
          <div key={r.k} className="row" style={{ background: '#fff', borderRadius: 18, padding: '8px 8px 8px 14px' }}>
            <span style={{ width: 14, height: 14, borderRadius: '50%', background: r.color }} />
            <span style={{ flex: 1 }}><b style={{ display: 'block', fontSize: '.95rem' }}>{r.k}</b><span className="label">{r.tip}</span></span>
            <motion.button whileTap={{ scale: 0.85 }} onClick={() => r.set(-1)} aria-label={`Quitar ${r.k}`} style={{ width: 44, height: 44, borderRadius: 14, background: '#F1F2F8', fontSize: '1.4rem', fontWeight: 800 }}>−</motion.button>
            <motion.span key={r.v} initial={{ scale: 1.6, color: r.color }} animate={{ scale: 1, color: '#1B1F3B' }} className="display" style={{ width: 32, textAlign: 'center', fontSize: '1.3rem', fontWeight: 600 }}>{r.v}</motion.span>
            <motion.button whileTap={{ scale: 0.85 }} onClick={() => r.set(1)} aria-label={`Agregar ${r.k}`} style={{ width: 44, height: 44, borderRadius: 14, background: r.color, color: '#fff', fontSize: '1.4rem', fontWeight: 800 }}>+</motion.button>
          </div>
        ))}
      </div>
    </>
  );
}

function MoleculeBuilder() {
  const { push } = useApp();
  const [cnt, setCnt] = useState<Record<string, number>>({ H: 2, O: 1 });
  const [ch, setCh] = useState(0);
  const [burst, setBurst] = useState(0);
  const key = molKey(cnt);
  const m = MOLECULES[key];
  const total = Object.values(cnt).reduce((a, b) => a + b, 0);
  const goal = MOLECULES[CHALLENGES[ch]];
  const raw = Object.keys(cnt).filter((k) => cnt[k] > 0).sort().map((k) => k + (cnt[k] > 1 ? subscript(String(cnt[k])) : '')).join('');
  const ve = Object.keys(cnt).reduce((s, k) => s + (VALENCE[k] || 0) * cnt[k], 0);
  const add = (s: string) => {
    const next = { ...cnt, [s]: Math.min(6, (cnt[s] || 0) + 1) };
    setCnt(next);
    if (molKey(next) === CHALLENGES[ch]) setBurst((b) => b + 1);
  };
  const solved = key === CHALLENGES[ch];

  return (
    <>
      <Confetti burst={burst} />
      <motion.button whileTap={{ scale: 0.97 }} onClick={() => push({ name: 'lewis' })} className="row"
        style={{ marginTop: 12, width: '100%', padding: '12px 16px', borderRadius: 20, background: 'var(--primary)', color: '#fff', textAlign: 'left' }}>
        <span style={{ flex: 1 }}><b style={{ display: 'block', fontSize: '.95rem' }}>Aprende Lewis paso a paso</b><span style={{ fontSize: '.75rem', fontWeight: 700, color: '#DCDBFF' }}>6 temas con ejemplos y práctica</span></span>
        <span aria-hidden="true" style={{ fontSize: '1.3rem', fontWeight: 800 }}>→</span>
      </motion.button>
      <div className="row" style={{ marginTop: 12, background: solved ? 'var(--ok-soft)' : 'var(--warm)', borderRadius: 20, padding: '12px 16px', transition: 'background .3s' }}>
        <span style={{ flex: 1, fontSize: '.85rem', fontWeight: 800, color: solved ? 'var(--ok-ink)' : 'var(--warm-ink)' }}>Reto {ch + 1}/{CHALLENGES.length}: forma {goal.name.toLowerCase()} ({goal.formula})</span>
        {solved
          ? <motion.button initial={{ scale: 0 }} animate={{ scale: 1 }} className="btn ok" style={{ height: 36, fontSize: '.78rem', padding: '0 12px' }} onClick={() => { setCh((ch + 1) % CHALLENGES.length); setCnt({}); }}>Siguiente →</motion.button>
          : <span style={{ fontSize: '.78rem', fontWeight: 800, color: 'var(--warm-ink)' }}>Pendiente</span>}
      </div>
      <p className="label" style={{ margin: '14px 8px 8px' }}>Toca los átomos para juntarlos</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0,1fr))', gap: 6 }}>
        {PAL.map(([s, bg, fg]) => (
          <motion.button key={s} whileTap={{ scale: 0.82, rotate: -6 }} onClick={() => add(s)} aria-label={`Agregar ${s}`}
            style={{ height: 56, borderRadius: 16, background: bg, color: fg, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', lineHeight: 1.1 }}>
            <span className="display" style={{ fontSize: '1.2rem', fontWeight: 700 }}>{s}</span>
            <span style={{ fontSize: '.7rem', fontWeight: 800 }}>×{cnt[s] || 0}</span>
          </motion.button>
        ))}
      </div>
      <div className="card" style={{ marginTop: 12 }}>
        <div className="row">
          <div style={{ flex: 1 }}>
            <p className="label">Tu molécula · {ve} electrones de valencia</p>
            <motion.p key={raw} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="display" style={{ margin: '2px 0 0', fontSize: '1.8rem', fontWeight: 700, transformOrigin: 'left' }}>{m ? m.formula : total ? raw : '—'}</motion.p>
            <p style={{ margin: 0, fontSize: '.88rem', fontWeight: 800, color: m ? 'var(--ok-ink)' : 'var(--muted)' }}>{m ? m.name : total ? 'Aún no forma una molécula conocida' : 'Agrega átomos para empezar'}</p>
          </div>
          <button className="btn soft" style={{ height: 44, fontSize: '.8rem' }} onClick={() => setCnt({})}>Reiniciar</button>
        </div>
        {/* Átomos sueltos flotando mientras no forman molécula */}
        {!m && total > 0 && (
          <div className="row" style={{ flexWrap: 'wrap', gap: 8, marginTop: 14, justifyContent: 'center' }}>
            {Object.keys(cnt).flatMap((s) => Array.from({ length: cnt[s] }, (_, i) => s + i)).map((id, i) => {
              const s = id.replace(/\d+$/, ''); const pal = PAL.find((x) => x[0] === s)!;
              return <motion.span key={id} initial={{ scale: 0 }} animate={{ scale: 1, y: [0, -6, 0] }} transition={{ scale: { type: 'spring' }, y: { duration: 1.6, repeat: Infinity, delay: i * 0.15 } }}
                className="display" style={{ width: 40, height: 40, borderRadius: '50%', background: pal[1], color: pal[2], display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>{s}</motion.span>;
            })}
          </div>
        )}
        <AnimatePresence>
          {m && (
            <motion.div key={key} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
              <p className="label" style={{ margin: '14px 0 6px' }}>Estructura de Lewis {m.ionic ? '(enlace iónico)' : '(enlace covalente)'}</p>
              <div style={{ background: 'var(--bg)', borderRadius: 18, padding: '18px 8px' }}><LewisView items={m.lewis} id={key} /></div>
              <p style={{ margin: '10px 0 0', fontSize: '.85rem', lineHeight: 1.45, fontWeight: 700, color: 'var(--ink2)' }}>{m.expl}</p>
              <p className="label" style={{ marginTop: 6 }}><span className="pair">·· / :</span> = par libre · línea = par compartido (enlace)</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}
