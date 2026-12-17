import { motion, AnimatePresence } from 'motion/react';
import { useMemo, useState } from 'react';
import { CATS, ELEMENTS, valence, type El } from '../data/elements';
import { Confetti } from '../components/ui';

type Mode = 'mix' | 'sym' | 'fam' | 'val' | 'lewis' | 'cards';
interface Q { tag: string; text: string; opts: string[]; a: number; why: string }
const MODES: { k: Mode; label: string }[] = [
  { k: 'mix', label: 'Repaso mixto' }, { k: 'sym', label: 'Símbolos' }, { k: 'fam', label: 'Familias' },
  { k: 'val', label: 'Valencia' }, { k: 'lewis', label: 'Lewis' }, { k: 'cards', label: 'Tarjetas' },
];
const COMMON = [1, 2, 3, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 26, 29, 30, 47, 50, 53, 79, 80, 82, 92];
const rnd = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
const shuffle = <T,>(a: T[]) => [...a].sort(() => Math.random() - 0.5);
function options(right: string, pool: string[]) {
  const set = new Set([right]); while (set.size < 4) set.add(rnd(pool));
  const opts = shuffle([...set]); return { opts, a: opts.indexOf(right) };
}
const el = (z: number) => ELEMENTS[z - 1];

const LEWIS_Q: Q[] = [
  { tag: 'Lewis', text: 'En la estructura de Lewis del agua (H₂O), ¿cuántos pares libres tiene el oxígeno?', opts: ['0', '1', '2', '3'], a: 2, why: 'El O comparte 2 pares con los H y le quedan 2 pares libres: 8 electrones en total.' },
  { tag: 'Lewis', text: '¿Qué tipo de enlace une a los dos átomos en N₂?', opts: ['Sencillo', 'Doble', 'Triple', 'Iónico'], a: 2, why: 'Cada N tiene 5 e⁻: comparten 3 pares (enlace triple) y les queda 1 par libre a cada uno.' },
  { tag: 'Lewis', text: 'En el NaCl, ¿qué hace el sodio con su electrón de valencia?', opts: ['Lo comparte', 'Lo cede al cloro', 'Lo duplica', 'Lo conserva'], a: 1, why: 'Es un enlace iónico: el Na lo cede y queda Na⁺; el Cl lo recibe y queda Cl⁻.' },
  { tag: 'Lewis', text: '¿Cuántos enlaces dobles tiene el CO₂?', opts: ['Ninguno', 'Uno', 'Dos', 'Tres'], a: 2, why: 'O=C=O: el carbono forma un enlace doble con cada oxígeno.' },
  { tag: 'Lewis', text: 'Según la regla del octeto, ¿cuántos electrones buscan tener los átomos en su última capa?', opts: ['2', '4', '6', '8'], a: 3, why: 'Ocho, como los gases nobles. El hidrógeno es la excepción: le bastan 2.' },
  { tag: 'Lewis', text: '¿Cuántos pares libres tiene el nitrógeno en el amoniaco (NH₃)?', opts: ['0', '1', '2', '3'], a: 1, why: 'N tiene 5 e⁻: usa 3 en los enlaces con H y le queda 1 par libre.' },
  { tag: 'Lewis', text: '¿Por qué el hidrógeno nunca va en el centro de una estructura de Lewis?', opts: ['Porque es muy pesado', 'Porque solo forma 1 enlace', 'Porque es un metal', 'Porque no tiene electrones'], a: 1, why: 'Con 1 electrón solo puede compartir 1 par, así que solo se une a un átomo.' },
];

function makeQ(mode: Mode): Q {
  const kind = mode === 'mix' ? rnd(['sym', 'name', 'fam', 'val', 'z', 'lewis'] as const) : mode === 'sym' ? rnd(['sym', 'name'] as const) : mode;
  const e: El = el(rnd(COMMON));
  const names = COMMON.map((z) => el(z).n), syms = COMMON.map((z) => el(z).s);
  switch (kind) {
    case 'sym': { const o = options(e.s, syms); return { tag: 'Símbolos', text: `¿Cuál es el símbolo químico del elemento ${e.n.toLowerCase()}?`, ...o, why: `${e.n} → ${e.s}.` }; }
    case 'name': { const o = options(e.n, names); return { tag: 'Símbolos', text: `¿Qué elemento tiene el símbolo ${e.s}?`, ...o, why: `${e.s} → ${e.n}.` }; }
    case 'z': { const o = options(e.n, names); return { tag: 'Átomo', text: `¿Qué elemento tiene número atómico ${e.z}?`, ...o, why: `El número atómico es la cantidad de protones: ${e.n} tiene ${e.z}.` }; }
    case 'fam': { const o = options(CATS[e.c].name, Object.values(CATS).map((c) => c.name)); return { tag: 'Familias', text: `¿A qué familia pertenece el elemento ${e.n.toLowerCase()} (${e.s})?`, ...o, why: `${e.n}: ${CATS[e.c].name}. ${CATS[e.c].info}` }; }
    case 'val': {
      const main = COMMON.map(el).filter((x) => valence(x) != null); const m = rnd(main); const v = String(valence(m));
      const o = options(v, ['1', '2', '3', '4', '5', '6', '7', '8']);
      return { tag: 'Valencia', text: `¿Cuántos electrones de valencia tiene el elemento ${m.n.toLowerCase()} (${m.s})?`, ...o, why: m.z === 2 ? 'El helio tiene 2 electrones y su única capa está llena.' : `Está en el grupo ${m.g}: tiene ${v} electrones en su última capa.` };
    }
    default: return rnd(LEWIS_Q);
  }
}

const TOTAL = 10;
export default function Quiz() {
  const [mode, setMode] = useState<Mode>('mix');
  const [round, setRound] = useState(0);
  return (
    <>
      <h1 className="title">Quiz</h1>
      <div className="chips">{MODES.map((m) => <button key={m.k} className={'chip' + (mode === m.k ? ' on' : '')} onClick={() => { setMode(m.k); setRound((r) => r + 1); }}>{m.label}</button>)}</div>
      {mode === 'cards' ? <Cards key={round} /> : <Game key={mode + round} mode={mode} restart={() => setRound((r) => r + 1)} />}
    </>
  );
}

function Game({ mode, restart }: { mode: Mode; restart: () => void }) {
  const qs = useMemo(() => {
    const out: Q[] = []; const seen = new Set<string>();
    let guard = 0;
    while (out.length < TOTAL && guard++ < 200) { const q = makeQ(mode); if (!seen.has(q.text)) { seen.add(q.text); out.push(q); } }
    return out;
  }, [mode]);
  const [i, setI] = useState(0); const [pick, setPick] = useState(-1);
  const [right, setRight] = useState(0); const [streak, setStreak] = useState(0); const [burst, setBurst] = useState(0);
  const done = i >= qs.length; const q = qs[Math.min(i, qs.length - 1)];
  const answered = pick >= 0; const ok = pick === q.a;
  const choose = (k: number) => {
    if (answered) return; setPick(k);
    if (k === q.a) { setRight(right + 1); setStreak(streak + 1); if ((streak + 1) % 3 === 0) setBurst((b) => b + 1); } else setStreak(0);
  };
  if (done) return (
    <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring' }} className="card" style={{ textAlign: 'center', padding: '28px 20px', marginTop: 8 }}>
      <Confetti burst={right >= 7 ? 1 : 0} />
      <p className="display" style={{ margin: 0, fontSize: '3.4rem', fontWeight: 700, color: 'var(--primary)' }}>{right}/{qs.length}</p>
      <p className="display" style={{ margin: '6px 0 0', fontSize: '1.35rem', fontWeight: 600 }}>{right >= 8 ? '¡Excelente!' : right >= 5 ? '¡Muy bien!' : '¡Sigue practicando!'}</p>
      <p style={{ margin: '8px 0 18px', fontSize: '.88rem', fontWeight: 700, color: 'var(--muted)' }}>Practica sin presión: nadie te califica, repite cuantas veces quieras.</p>
      <button className="btn ok block" onClick={restart}>Otra ronda</button>
    </motion.div>
  );
  return (
    <>
      <Confetti burst={burst} />
      <div className="row" style={{ margin: '0 8px 12px' }}>
        <div style={{ flex: 1, height: 10, borderRadius: 5, background: '#E3E6F3', overflow: 'hidden' }}>
          <motion.div animate={{ width: `${(100 * (i + (answered ? 1 : 0))) / qs.length}%` }} transition={{ type: 'spring', stiffness: 120, damping: 20 }} style={{ height: '100%', background: 'var(--ok)', borderRadius: 5 }} />
        </div>
        <span className="label">{i + 1}/{qs.length}</span>
        <motion.span key={streak} initial={{ scale: 1.5 }} animate={{ scale: 1 }} style={{ padding: '4px 10px', borderRadius: 12, background: '#FFE3C2', color: '#8A3B00', fontSize: '.75rem', fontWeight: 800 }}>Racha {streak}</motion.span>
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={i} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.22 }}>
          <div className="card" style={{ padding: '20px 18px' }}>
            <span style={{ display: 'inline-block', padding: '4px 10px', borderRadius: 10, background: 'var(--primary-soft)', color: '#3730A3', fontSize: '.72rem', fontWeight: 800 }}>{q.tag}</span>
            <p className="display" style={{ margin: '12px 0 0', fontSize: '1.35rem', fontWeight: 600, lineHeight: 1.25 }}>{q.text}</p>
          </div>
          <div className="grid2" style={{ gap: 10, marginTop: 12 }}>
            {q.opts.map((t, k) => {
              const isRight = answered && k === q.a, isWrong = answered && k === pick && !ok;
              return (
                <motion.button key={k} onClick={() => choose(k)} whileTap={{ scale: 0.95 }}
                  animate={isWrong ? { x: [0, -10, 10, -6, 6, 0] } : isRight ? { scale: [1, 1.08, 1] } : {}}
                  transition={{ duration: 0.4 }}
                  className="display" style={{ minHeight: 72, borderRadius: 20, border: '3px solid', borderColor: isRight ? 'var(--ok)' : isWrong ? 'var(--bad)' : 'var(--line)', background: isRight ? 'var(--ok-soft)' : isWrong ? 'var(--bad-soft)' : '#fff', color: isRight ? 'var(--ok-ink)' : isWrong ? 'var(--bad-ink)' : 'var(--ink)', fontSize: t.length > 14 ? '.95rem' : '1.15rem', fontWeight: 600, padding: 8 }}>{t}</motion.button>
              );
            })}
          </div>
          <AnimatePresence>
            {answered && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                <div style={{ marginTop: 12, borderRadius: 20, padding: '14px 16px', background: ok ? 'var(--ok-soft)' : 'var(--bad-soft)' }}>
                  <p style={{ margin: 0, fontSize: '1rem', fontWeight: 800, color: ok ? 'var(--ok-ink)' : 'var(--bad-ink)' }}>{ok ? '¡Correcto!' : `Casi… era ${q.opts[q.a]}`}</p>
                  <p style={{ margin: '4px 0 0', fontSize: '.88rem', lineHeight: 1.45, fontWeight: 700, color: 'var(--ink2)' }}>{q.why}</p>
                </div>
                <button className="btn primary block" style={{ marginTop: 12 }} onClick={() => { setI(i + 1); setPick(-1); }}>{i + 1 < qs.length ? 'Siguiente →' : 'Ver resultado'}</button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </AnimatePresence>
    </>
  );
}

function Cards() {
  const deck = useMemo(() => shuffle(COMMON).map(el), []);
  const [i, setI] = useState(0); const [flip, setFlip] = useState(false);
  const e = deck[i % deck.length]; const c = CATS[e.c];
  const go = (d: number) => { setFlip(false); setI((i + d + deck.length) % deck.length); };
  return (
    <>
      <p className="label" style={{ margin: '0 8px 10px' }}>Toca la tarjeta para voltearla · desliza para cambiar</p>
      <div style={{ perspective: 1000 }}>
        <motion.div key={i} drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={0.5} onDragEnd={(_, inf) => { if (inf.offset.x < -70) go(1); else if (inf.offset.x > 70) go(-1); }}
          onClick={() => setFlip(!flip)} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1, rotateY: flip ? 180 : 0 }} transition={{ type: 'spring', stiffness: 200, damping: 20 }}
          style={{ position: 'relative', height: 320, transformStyle: 'preserve-3d', cursor: 'pointer' }}>
          <div style={{ position: 'absolute', inset: 0, backfaceVisibility: 'hidden', borderRadius: 28, background: c.bg, color: c.fg, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <span className="display" style={{ fontSize: '6rem', fontWeight: 700, lineHeight: 1 }}>{e.s}</span>
            <span style={{ marginTop: 12, fontWeight: 800 }}>¿Qué elemento es?</span>
          </div>
          <div style={{ position: 'absolute', inset: 0, backfaceVisibility: 'hidden', transform: 'rotateY(180deg)', borderRadius: 28, background: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 20, textAlign: 'center' }}>
            <span className="display" style={{ fontSize: '2.4rem', fontWeight: 700 }}>{e.n}</span>
            <span style={{ marginTop: 6, fontWeight: 800, color: c.fg }}>{c.name}</span>
            <span style={{ marginTop: 10, fontWeight: 700, color: 'var(--muted)' }}>Z = {e.z} · {e.m} g/mol{valence(e) != null ? ` · ${valence(e)} e⁻ de valencia` : ''}</span>
          </div>
        </motion.div>
      </div>
      <div className="row" style={{ marginTop: 14 }}>
        <button className="btn soft" style={{ flex: 1 }} onClick={() => go(-1)}>← Anterior</button>
        <button className="btn primary" style={{ flex: 1 }} onClick={() => go(1)}>Siguiente →</button>
      </div>
    </>
  );
}
