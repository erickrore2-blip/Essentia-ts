import { motion, AnimatePresence } from 'motion/react';
import { useMemo, useState } from 'react';
import { CATS, ELEMENTS, subscript } from '../data/elements';
import { BY_KEY, COMPOUNDS, hint, keyOf } from '../data/compounds';
import { USES } from '../data/uses';
import { ionic3d, layout3d } from '../lib/geometry';
import Molecule3D from '../components/Molecule3D';
import LewisSVG from '../components/LewisSVG';
import { Bohr, Confetti, Sheet } from '../components/ui';
import { useApp } from '../lib/store';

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
      <motion.div key={'u' + p} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="card" style={{ marginTop: 12, background: 'var(--ok-soft)' }}>
        <p style={{ margin: '0 0 6px', fontWeight: 800, color: 'var(--ok-ink)' }}>¿Para qué sirve el {el.n.toLowerCase()}?</p>
        {(USES[p] || []).map((u) => <p key={u} style={{ margin: '2px 0', fontSize: '.88rem', fontWeight: 700, color: 'var(--ink2)' }}>• {u}</p>)}
      </motion.div>
    </>
  );
}

const PAL: [string, string, string][] = [
  ['H', '#EEF0F6', '#1B1F3B'], ['C', '#2E3248', '#FFFFFF'], ['N', '#2F5BD3', '#FFFFFF'], ['O', '#D63B40', '#FFFFFF'],
  ['F', '#B9E6A1', '#1F4D0B'], ['Cl', '#1E8F50', '#FFFFFF'], ['Br', '#9B2C24', '#FFFFFF'], ['I', '#7A2BA8', '#FFFFFF'],
  ['S', '#F5D547', '#4A3B00'], ['P', '#F08A24', '#3D1F00'], ['Na', '#8B5CF6', '#FFFFFF'], ['K', '#6D3FD0', '#FFFFFF'],
  ['Mg', '#2F9E5A', '#FFFFFF'], ['Ca', '#3E8E6B', '#FFFFFF'], ['Al', '#B8A0A8', '#2A1A20'], ['Fe', '#C9671F', '#FFFFFF'],
];
const CHALLENGES = ['H2O1', 'H3N1', 'C1O2', 'C1H4', 'Cl1Na1', 'C2H6O1', 'C1Ca1O3', 'H1Na1O1', 'H2O4S1', 'C6H12O6'];
const fromKey = (k: string) => Object.fromEntries([...k.matchAll(/([A-Z][a-z]?)(\d+)/g)].map((m) => [m[1], Number(m[2])]));

function MoleculeBuilder() {
  const { push, settings, update, showToast } = useApp();
  const [cnt, setCnt] = useState<Record<string, number>>({ H: 2, O: 1 });
  const [ch, setCh] = useState(0);
  const [burst, setBurst] = useState(0);
  const [view, setView] = useState<'3d' | 'lewis'>('3d');
  const [lone, setLone] = useState(false);
  const [book, setBook] = useState(false);
  const key = keyOf(cnt);
  const c = BY_KEY[key];
  const total = Object.values(cnt).reduce((a, b) => a + b, 0);
  const goal = BY_KEY[CHALLENGES[ch]];
  const raw = Object.keys(cnt).filter((k) => cnt[k] > 0).sort().map((k) => k + (cnt[k] > 1 ? subscript(String(cnt[k])) : '')).join('');
  const mol = useMemo(() => (c ? (c.kind === 'cov' ? { m: layout3d(c.g!), crystal: false } : (() => { const r = ionic3d(c); return { m: r, crystal: r.crystal }; })()) : null), [c]);

  const set = (next: Record<string, number>) => {
    setCnt(next);
    const k = keyOf(next); const found = BY_KEY[k];
    if (found && !settings.found.includes(k)) { update({ found: [...settings.found, k] }); setBurst((b) => b + 1); showToast(`¡Descubriste: ${found.name}!`); }
    else if (k === CHALLENGES[ch]) setBurst((b) => b + 1);
  };
  const add = (s: string) => set({ ...cnt, [s]: Math.min(12, (cnt[s] || 0) + 1) });
  const remove = (s: string) => { const n = { ...cnt, [s]: (cnt[s] || 0) - 1 }; if (n[s] <= 0) delete n[s]; set(n); };
  const solved = key === CHALLENGES[ch];

  return (
    <>
      <Confetti burst={burst} />
      <div className="grid2" style={{ marginTop: 12, gap: 8 }}>
        <motion.button whileTap={{ scale: 0.96 }} onClick={() => push({ name: 'lewis' })} style={{ padding: '12px 14px', borderRadius: 20, background: 'var(--primary)', color: '#fff', textAlign: 'left' }}>
          <b style={{ display: 'block', fontSize: '.9rem' }}>Aprende Lewis</b><span style={{ fontSize: '.72rem', fontWeight: 700, color: '#DCDBFF' }}>6 temas paso a paso</span>
        </motion.button>
        <motion.button whileTap={{ scale: 0.96 }} onClick={() => setBook(true)} style={{ padding: '12px 14px', borderRadius: 20, background: '#FFF1A8', color: '#5C4400', textAlign: 'left' }}>
          <b style={{ display: 'block', fontSize: '.9rem' }}>Recetario</b><span style={{ fontSize: '.72rem', fontWeight: 700 }}>Descubiertos {settings.found.length}/{COMPOUNDS.length}</span>
        </motion.button>
      </div>
      <div className="row" style={{ marginTop: 10, background: solved ? 'var(--ok-soft)' : 'var(--warm)', borderRadius: 20, padding: '12px 16px', transition: 'background .3s' }}>
        <span style={{ flex: 1, fontSize: '.84rem', fontWeight: 800, color: solved ? 'var(--ok-ink)' : 'var(--warm-ink)' }}>Reto {ch + 1}/{CHALLENGES.length}: forma {goal.name.toLowerCase()} ({goal.f})</span>
        {solved
          ? <motion.button initial={{ scale: 0 }} animate={{ scale: 1 }} className="btn ok" style={{ height: 36, fontSize: '.78rem', padding: '0 12px' }} onClick={() => { setCh((ch + 1) % CHALLENGES.length); setCnt({}); }}>Siguiente →</motion.button>
          : <span style={{ fontSize: '.75rem', fontWeight: 800, color: 'var(--warm-ink)' }}>Pendiente</span>}
      </div>
      <p className="label" style={{ margin: '12px 8px 8px' }}>Toca los átomos para juntarlos (los que quieras)</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0,1fr))', gap: 6 }}>
        {PAL.map(([s, bg, fg]) => (
          <motion.button key={s} whileTap={{ scale: 0.82, rotate: -6 }} onClick={() => add(s)} aria-label={`Agregar ${s}`}
            style={{ height: 50, borderRadius: 15, background: bg, color: fg, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            <span className="display" style={{ fontSize: '1.15rem', fontWeight: 700 }}>{s}</span>
            {(cnt[s] || 0) > 0 && <motion.span key={cnt[s]} initial={{ scale: 1.8 }} animate={{ scale: 1 }} style={{ fontSize: '.7rem', fontWeight: 800, background: 'rgba(255,255,255,.85)', color: '#1B1F3B', borderRadius: 8, padding: '1px 5px' }}>{cnt[s]}</motion.span>}
          </motion.button>
        ))}
      </div>

      <div className="card" style={{ marginTop: 12 }}>
        <div className="row">
          <div style={{ flex: 1, minWidth: 0 }}>
            <p className="label">Tu compuesto</p>
            <motion.p key={raw} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="display" style={{ margin: '2px 0 0', fontSize: '1.7rem', fontWeight: 700, transformOrigin: 'left' }}>{c ? c.f : total ? raw : '—'}</motion.p>
            <p style={{ margin: 0, fontSize: '.88rem', fontWeight: 800, color: c ? 'var(--ok-ink)' : 'var(--muted)' }}>{c ? c.name : total ? 'Compuesto desconocido' : 'Agrega átomos para empezar'}</p>
          </div>
          <button className="btn soft" style={{ height: 42, fontSize: '.78rem', padding: '0 12px' }} onClick={() => setCnt({})}>Vaciar</button>
        </div>
        {total > 0 && (
          <div className="row" style={{ flexWrap: 'wrap', gap: 6, marginTop: 10 }}>
            {Object.keys(cnt).filter((k) => cnt[k] > 0).map((s) => (
              <button key={s} onClick={() => remove(s)} aria-label={`Quitar un ${s}`} style={{ height: 32, padding: '0 10px', borderRadius: 10, background: '#F1F2F8', fontSize: '.78rem', fontWeight: 800 }}>{s} ×{cnt[s]}  −</button>
            ))}
          </div>
        )}
        {!c && total > 0 && <p style={{ margin: '12px 0 0', fontSize: '.85rem', lineHeight: 1.45, fontWeight: 700, color: 'var(--ink2)', background: 'var(--bg)', borderRadius: 14, padding: 12 }}>{hint(cnt)}</p>}
        <AnimatePresence mode="wait">
          {c && mol && (
            <motion.div key={key} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, background: '#E6E8F4', padding: 4, borderRadius: 14, marginTop: 14 }}>
                {(['3d', 'lewis'] as const).map((v) => (
                  <button key={v} onClick={() => setView(v)} style={{ position: 'relative', height: 38, borderRadius: 11, fontSize: '.82rem', fontWeight: 800, color: view === v ? 'var(--primary-ink)' : 'var(--muted)' }}>
                    {view === v && <motion.span layoutId="mol-view" style={{ position: 'absolute', inset: 0, background: '#fff', borderRadius: 11 }} />}
                    <span style={{ position: 'relative' }}>{v === '3d' ? 'Modelo 3D' : 'Modelo de Lewis'}</span>
                  </button>
                ))}
              </div>
              <div style={{ marginTop: 10, background: 'radial-gradient(circle at 50% 40%, #FFFFFF, #ECEEF8)', borderRadius: 18, overflow: 'hidden', position: 'relative' }}>
                {view === '3d'
                  ? <Molecule3D mol={mol.m} crystal={mol.crystal} showLone={lone} animate={settings.motion} />
                  : <div style={{ padding: '14px 8px' }}><LewisSVG c={c} /></div>}
                {view === '3d' && c.kind === 'cov' && mol.m.lone.length > 0 && (
                  <button onClick={() => setLone(!lone)} style={{ position: 'absolute', right: 8, top: 8, height: 32, padding: '0 10px', borderRadius: 10, background: lone ? '#FFE3D9' : '#fff', color: '#B4301A', fontSize: '.72rem', fontWeight: 800, boxShadow: '0 1px 4px rgba(0,0,0,.1)' }}>{lone ? 'Ocultar' : 'Ver'} pares libres</button>
                )}
              </div>
              <p className="label" style={{ marginTop: 6, textAlign: 'center' }}>
                {view === '3d' ? (mol.crystal ? 'Así se acomodan los iones en el cristal · gíralo con el dedo' : c.kind === 'ion' ? 'Así se acomodan los iones (una unidad de fórmula) · gíralo con el dedo' : 'Gíralo con el dedo · pellizca para acercar') : <><span className="pair">●●</span> = par de electrones libre · línea = par compartido</>}
              </p>
              {c.note && <p className="label" style={{ marginTop: 4, textAlign: 'center' }}>{c.note}</p>}
              <motion.button whileTap={{ scale: 0.96 }} onClick={() => push({ name: 'ar', key: c.key })} className="btn block" style={{ marginTop: 10, background: 'linear-gradient(90deg, #8B5CF6, #EC4899)', color: '#fff' }}>Verlo en realidad aumentada</motion.button>
              <div style={{ marginTop: 12, background: 'var(--ok-soft)', borderRadius: 16, padding: '12px 14px' }}>
                <p style={{ margin: '0 0 6px', fontWeight: 800, color: 'var(--ok-ink)', fontSize: '.9rem' }}>¿Para qué sirve? · {c.kind === 'ion' ? 'Compuesto iónico' : 'Compuesto covalente'}</p>
                {c.uses.map((u, i) => <motion.p key={u} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 + i * 0.1 }} style={{ margin: '2px 0', fontSize: '.88rem', fontWeight: 700, color: 'var(--ink2)' }}>• {u}</motion.p>)}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <Sheet open={book} onClose={() => setBook(false)}>
        <h2 className="display" style={{ margin: '0 4px 4px', fontSize: '1.3rem' }}>Recetario de compuestos</h2>
        <p className="label" style={{ margin: '0 4px 12px' }}>Los que ya formaste aparecen a color. Toca uno para cargar sus átomos.</p>
        {(['cov', 'ion'] as const).map((kind) => (
          <div key={kind}>
            <p className="label" style={{ margin: '10px 4px 6px', fontSize: '.8rem' }}>{kind === 'cov' ? 'Moléculas (covalentes)' : 'Compuestos iónicos'}</p>
            <div className="grid2" style={{ gap: 6 }}>
              {COMPOUNDS.filter((x) => x.kind === kind).map((x) => {
                const got = settings.found.includes(x.key);
                return (
                  <button key={x.key + x.f} onClick={() => { setBook(false); set(fromKey(x.key)); }}
                    style={{ textAlign: 'left', padding: '8px 10px', borderRadius: 12, background: got ? '#fff' : '#ECEEF5', opacity: got ? 1 : 0.75 }}>
                    <b className="display" style={{ display: 'block', fontSize: '.95rem', color: got ? 'var(--primary-ink)' : 'var(--muted)' }}>{x.f}</b>
                    <span style={{ fontSize: '.7rem', fontWeight: 700, color: 'var(--ink2)' }}>{got ? x.name : '¿?'}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </Sheet>
    </>
  );
}
