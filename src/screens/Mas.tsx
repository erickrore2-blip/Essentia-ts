import { motion } from 'motion/react';
import { useMemo, useState, type ReactNode } from 'react';
import { BY_SYMBOL, CATS, ELEMENTS, mass, prettyConfig, type El } from '../data/elements';
import { BackHeader } from '../components/ui';
import { useApp, type ToolName } from '../lib/store';
import { AUTHOR } from '../ts-brand/Splash';
import { CARD_COMPOUND, CARD_IDS, MARKER_SVG } from '../data/arCards';
import { cardsHtml, printHtml } from '../lib/print';

const MENU: { t: ToolName; title: string; sub: string; bg: string; fg: string }[] = [
  { t: 'tarjetas', title: 'Realidad aumentada', sub: 'Tarjetas: ver e imprimir', bg: '#F3E8FF', fg: '#6B21A8' },
  { t: 'solubilidad', title: 'Tabla de solubilidad', sub: 'Cationes × aniones', bg: '#FFF1A8', fg: '#5C4400' },
  { t: 'comparar', title: 'Comparar elementos', sub: 'Dos elementos lado a lado', bg: '#D3F3E1', fg: '#06582F' },
  { t: 'moeller', title: 'Configuración electrónica', sub: 'Diagrama de Moeller', bg: '#D9E7FF', fg: '#123C8C' },
  { t: 'glosario', title: 'Glosario', sub: 'Términos de química', bg: '#E8DCFF', fg: '#3F1A9E' },
  { t: 'notas', title: 'Mis notas', sub: 'Apuntes por elemento', bg: '#FFE3C2', fg: '#7A3300' },
  { t: 'acerca', title: 'Acerca de', sub: 'Datos y créditos', bg: '#FFDCEF', fg: '#8A0E52' },
];

export default function Mas() {
  const { push } = useApp();
  return (
    <>
      <h1 className="title">Herramientas</h1>
      <Calculadora />
      <div className="grid2" style={{ gap: 10, marginTop: 12 }}>
        {MENU.map((m, i) => (
          <motion.button key={m.t} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 * i }} whileTap={{ scale: 0.95 }}
            onClick={() => push({ name: 'tool', tool: m.t })} style={{ textAlign: 'left', borderRadius: 22, padding: 16, background: m.bg, color: m.fg, minHeight: 92 }}>
            <span className="display" style={{ display: 'block', fontSize: '1.05rem', fontWeight: 600 }}>{m.title}</span>
            <span style={{ display: 'block', marginTop: 4, fontSize: '.75rem', fontWeight: 700 }}>{m.sub}</span>
          </motion.button>
        ))}
      </div>
      <button className="card row" style={{ width: '100%', marginTop: 12, textAlign: 'left' }} onClick={() => push({ name: 'tool', tool: 'ajustes' })}>
        <span style={{ flex: 1 }}><b style={{ display: 'block' }}>Ajustes</b><span className="label">Tamaño de letra y animaciones</span></span><span aria-hidden="true">→</span>
      </button>
    </>
  );
}

export function Tool({ tool }: { tool: ToolName }) {
  const map: Record<ToolName, [string, ReactNode]> = {
    calc: ['Masa molar', <Calculadora />], comparar: ['Comparar elementos', <Comparar />], solubilidad: ['Tabla de solubilidad', <Solubilidad />],
    moeller: ['Configuración electrónica', <Moeller />], glosario: ['Glosario', <Glosario />], notas: ['Mis notas', <Notas />],
    ajustes: ['Ajustes', <Ajustes />], acerca: ['Acerca de', <Acerca />], tarjetas: ['Realidad aumentada', <Tarjetas />],
  };
  const [title, body] = map[tool];
  return <><BackHeader title={title} />{body}</>;
}

/* ---------- Calculadora de masa molar ---------- */
function parseFormula(s: string): Record<string, number> {
  let i = 0;
  const group = (): Record<string, number> => {
    const out: Record<string, number> = {};
    while (i < s.length && s[i] !== ')') {
      let part: Record<string, number>;
      if (s[i] === '(') { i++; part = group(); if (s[i] !== ')') throw new Error('par'); i++; }
      else { const m = /^[A-Z][a-z]?/.exec(s.slice(i)); if (!m || !BY_SYMBOL[m[0]]) throw new Error('sym'); i += m[0].length; part = { [m[0]]: 1 }; }
      const d = /^\d+/.exec(s.slice(i)); const k = d ? parseInt(d[0], 10) : 1; if (d) i += d[0].length;
      for (const x in part) out[x] = (out[x] || 0) + part[x] * k;
    }
    return out;
  };
  const r = group(); if (i !== s.length || !Object.keys(r).length) throw new Error('fin'); return r;
}
function Calculadora() {
  const [f, setF] = useState('H2SO4');
  const res = useMemo(() => { try { return parseFormula(f.replace(/\s/g, '')); } catch { return null; } }, [f]);
  const total = res ? Object.entries(res).reduce((s, [k, n]) => s + n * mass(BY_SYMBOL[k]), 0) : 0;
  return (
    <section className="card">
      <h2>Calculadora de masa molar</h2>
      <label className="label" htmlFor="formula">Escribe una fórmula (ej. H2SO4, Ca(OH)2)</label>
      <input id="formula" className="input" style={{ marginTop: 6 }} value={f} onChange={(e) => setF(e.target.value)} autoCapitalize="off" autoCorrect="off" spellCheck={false} />
      <div className="row" style={{ flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
        {['H2O', 'NaCl', 'CO2', 'Ca(OH)2', 'C6H12O6', 'NH3'].map((t) => <button key={t} className="chip" style={{ background: '#F1F2F8', height: 34 }} onClick={() => setF(t)}>{t}</button>)}
      </div>
      {res ? (
        <>
          <motion.p key={total.toFixed(3)} initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="display" style={{ margin: '14px 0 8px', fontSize: '1.9rem', fontWeight: 700, color: 'var(--primary-ink)' }}>
            {total.toFixed(3)} <span style={{ fontSize: '1rem', color: 'var(--muted)' }}>g/mol</span>
          </motion.p>
          {Object.entries(res).map(([k, n]) => {
            const e = BY_SYMBOL[k]; const sub = n * mass(e); const pc = (100 * sub) / total;
            return (
              <div key={k} style={{ padding: '7px 0', borderTop: '1px solid #EEF0F6' }}>
                <div className="row" style={{ fontSize: '.88rem', fontWeight: 700 }}>
                  <span style={{ width: 36, height: 30, borderRadius: 10, background: CATS[e.c].bg, color: CATS[e.c].fg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800 }}>{k}</span>
                  <span style={{ flex: 1 }}>{n} × {e.m}</span><b>{sub.toFixed(3)}</b><span style={{ width: 52, textAlign: 'right', color: 'var(--muted)' }}>{pc.toFixed(1)}%</span>
                </div>
                <div style={{ height: 6, borderRadius: 3, background: '#EEF0F6', marginTop: 6, overflow: 'hidden' }}>
                  <motion.div initial={{ width: 0 }} animate={{ width: `${pc}%` }} transition={{ type: 'spring', stiffness: 90, damping: 18 }} style={{ height: '100%', background: CATS[e.c].fg, borderRadius: 3 }} />
                </div>
              </div>
            );
          })}
        </>
      ) : f.trim() && <p style={{ margin: '14px 0 0', fontWeight: 800, color: '#B42318', fontSize: '.88rem' }}>Revisa la fórmula: cada símbolo empieza con mayúscula (Cl, no CL) y los paréntesis deben cerrar.</p>}
    </section>
  );
}

/* ---------- Comparar ---------- */
function ElementSelect({ value, onChange, label }: { value: number; onChange: (z: number) => void; label: string }) {
  return (
    <select aria-label={label} value={value} onChange={(e) => onChange(Number(e.target.value))} className="input" style={{ fontSize: '.95rem', padding: '0 10px' }}>
      {ELEMENTS.map((e) => <option key={e.z} value={e.z}>{e.z} · {e.n}</option>)}
    </select>
  );
}
function Comparar() {
  const [a, setA] = useState(11); const [b, setB] = useState(17);
  const A = ELEMENTS[a - 1], B = ELEMENTS[b - 1];
  const props: { k: string; get: (e: El) => number | null; unit: string }[] = [
    { k: 'Número atómico', get: (e) => e.z, unit: '' }, { k: 'Masa atómica', get: (e) => mass(e), unit: 'g/mol' },
    { k: 'Electronegatividad', get: (e) => e.en, unit: '' }, { k: 'Punto de fusión', get: (e) => e.mp, unit: '°C' },
    { k: 'Punto de ebullición', get: (e) => e.bp, unit: '°C' }, { k: 'Capas de electrones', get: (e) => e.sh.length, unit: '' },
  ];
  return (
    <>
      <div className="grid2" style={{ gap: 10 }}>
        {[[A, setA, a], [B, setB, b]].map(([e, set, v], i) => {
          const el = e as El; const c = CATS[el.c];
          return (
            <div key={i} className="card" style={{ padding: 12 }}>
              <motion.div key={el.z} initial={{ rotateY: 90 }} animate={{ rotateY: 0 }} style={{ height: 96, borderRadius: 18, background: c.bg, color: c.fg, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', marginBottom: 8 }}>
                <span className="display" style={{ fontSize: '2.4rem', fontWeight: 700, lineHeight: 1 }}>{el.s}</span>
                <span style={{ fontSize: '.75rem', fontWeight: 800 }}>{c.name}</span>
              </motion.div>
              <ElementSelect value={v as number} onChange={set as (z: number) => void} label={`Elemento ${i + 1}`} />
            </div>
          );
        })}
      </div>
      <section className="card" style={{ marginTop: 12 }}>
        {props.map((p) => {
          const va = p.get(A), vb = p.get(B); const max = Math.max(Math.abs(va ?? 0), Math.abs(vb ?? 0)) || 1;
          return (
            <div key={p.k} style={{ marginBottom: 12 }}>
              <p className="label" style={{ textAlign: 'center' }}>{p.k}{p.unit ? ` (${p.unit})` : ''}</p>
              <div className="row" style={{ gap: 6 }}>
                <span style={{ width: 64, textAlign: 'right', fontWeight: 800, fontSize: '.82rem' }}>{va ?? '—'}</span>
                <div style={{ flex: 1, height: 12, display: 'flex', justifyContent: 'flex-end', background: '#EEF0F6', borderRadius: 6, overflow: 'hidden' }}>
                  <motion.div animate={{ width: `${(100 * Math.abs(va ?? 0)) / max}%` }} style={{ background: CATS[A.c].fg, borderRadius: 6 }} />
                </div>
                <div style={{ flex: 1, height: 12, background: '#EEF0F6', borderRadius: 6, overflow: 'hidden' }}>
                  <motion.div animate={{ width: `${(100 * Math.abs(vb ?? 0)) / max}%` }} style={{ height: '100%', background: CATS[B.c].fg, borderRadius: 6 }} />
                </div>
                <span style={{ width: 64, fontWeight: 800, fontSize: '.82rem' }}>{vb ?? '—'}</span>
              </div>
            </div>
          );
        })}
        <div className="grid2"><p className="label">{prettyConfig(A.cs)}</p><p className="label" style={{ textAlign: 'right' }}>{prettyConfig(B.cs)}</p></div>
      </section>
    </>
  );
}

/* ---------- Solubilidad (reglas generales de solubilidad en agua) ---------- */
const CATIONS = ['Na⁺', 'K⁺', 'NH₄⁺', 'Mg²⁺', 'Ca²⁺', 'Ba²⁺', 'Fe²⁺', 'Fe³⁺', 'Cu²⁺', 'Zn²⁺', 'Al³⁺', 'Ag⁺', 'Pb²⁺'];
const ANIONS = ['NO₃⁻', 'CH₃COO⁻', 'Cl⁻', 'Br⁻', 'I⁻', 'SO₄²⁻', 'CO₃²⁻', 'PO₄³⁻', 'OH⁻', 'S²⁻'];
function sol(cat: string, an: string): 'S' | 'P' | 'I' | '—' {
  if (['Na⁺', 'K⁺', 'NH₄⁺'].includes(cat)) return 'S';
  if (an === 'NO₃⁻') return 'S';
  if (an === 'CH₃COO⁻') return cat === 'Ag⁺' ? 'P' : 'S';
  if (['Cl⁻', 'Br⁻', 'I⁻'].includes(an)) return cat === 'Ag⁺' ? 'I' : cat === 'Pb²⁺' ? (an === 'I⁻' ? 'I' : 'P') : 'S';
  if (an === 'SO₄²⁻') return ['Ba²⁺', 'Pb²⁺'].includes(cat) ? 'I' : ['Ca²⁺', 'Ag⁺'].includes(cat) ? 'P' : 'S';
  if (an === 'OH⁻') return cat === 'Ba²⁺' ? 'S' : cat === 'Ca²⁺' ? 'P' : 'I';
  if (['CO₃²⁻', 'S²⁻'].includes(an) && ['Fe³⁺', 'Al³⁺'].includes(cat)) return '—';
  if (an === 'S²⁻' && ['Mg²⁺', 'Ca²⁺', 'Ba²⁺'].includes(cat)) return 'S';
  return 'I';
}
const SOL_STYLE = { S: ['#D3F3E1', '#06713F'], P: ['#FFF1A8', '#6B5000'], I: ['#FFE3E3', '#A11A1A'], '—': ['#EEF0F6', '#555B7A'] };
function Solubilidad() {
  const [hl, setHl] = useState<[number, number] | null>(null);
  return (
    <>
      <div className="row" style={{ gap: 8, margin: '0 4px 10px', flexWrap: 'wrap' }}>
        {(['S', 'P', 'I', '—'] as const).map((k) => <span key={k} style={{ padding: '4px 10px', borderRadius: 10, background: SOL_STYLE[k][0], color: SOL_STYLE[k][1], fontWeight: 800, fontSize: '.75rem' }}>{k} = {{ S: 'Soluble', P: 'Poco soluble', I: 'Insoluble', '—': 'No existe en agua' }[k]}</span>)}
      </div>
      <div className="card" style={{ overflowX: 'auto', padding: 10 }}>
        <table className="sol">
          <thead><tr><th></th>{ANIONS.map((a, j) => <th key={a} style={{ color: hl?.[1] === j ? 'var(--primary)' : undefined }}>{a}</th>)}</tr></thead>
          <tbody>
            {CATIONS.map((c, i) => (
              <tr key={c}><th style={{ textAlign: 'left', color: hl?.[0] === i ? 'var(--primary)' : undefined }}>{c}</th>
                {ANIONS.map((a, j) => { const v = sol(c, a); const on = hl && (hl[0] === i || hl[1] === j);
                  return <motion.td key={a} onClick={() => setHl([i, j])} animate={{ scale: hl?.[0] === i && hl?.[1] === j ? 1.15 : 1 }}
                    style={{ background: SOL_STYLE[v][0], color: SOL_STYLE[v][1], outline: on ? '2px solid var(--primary)' : 'none', cursor: 'pointer' }}>{v}</motion.td>; })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="card" style={{ marginTop: 12, fontSize: '.88rem', fontWeight: 700, lineHeight: 1.45 }}>
        {hl ? <>La sal formada por <b>{CATIONS[hl[0]]}</b> y <b>{ANIONS[hl[1]]}</b> es <b>{{ S: 'soluble', P: 'poco soluble', I: 'insoluble', '—': 'inexistente en agua (se descompone)' }[sol(CATIONS[hl[0]], ANIONS[hl[1]])]}</b> en agua.</> : 'Busca la fila del catión y la columna del anión: la solubilidad está en la intersección. Toca una casilla.'}
      </p>
    </>
  );
}

/* ---------- Diagrama de Moeller ---------- */
const ORDER = ['1s', '2s', '2p', '3s', '3p', '4s', '3d', '4p', '5s', '4d', '5p', '6s', '4f', '5d', '6p', '7s', '5f', '6d', '7p'];
const CAP: Record<string, number> = { s: 2, p: 6, d: 10, f: 14 };
function Moeller() {
  const [z, setZ] = useState(26);
  const e = ELEMENTS[z - 1];
  const filled: Record<string, number> = {};
  (e.cf || '').split(' ').forEach((t) => { const m = /^(\d[spdf])(\d+)$/.exec(t); if (m) filled[m[1]] = Number(m[2]); });
  const rows = [['1s'], ['2s', '2p'], ['3s', '3p', '3d'], ['4s', '4p', '4d', '4f'], ['5s', '5p', '5d', '5f'], ['6s', '6p', '6d'], ['7s', '7p']];
  const seq = ORDER.filter((o) => filled[o]);
  return (
    <>
      <div className="card"><ElementSelect value={z} onChange={setZ} label="Elemento" />
        <p className="display" style={{ margin: '12px 0 0', fontSize: '1.15rem', fontWeight: 600 }}>{prettyConfig(e.cf)}</p>
        <p className="label" style={{ marginTop: 4 }}>Abreviada: {prettyConfig(e.cs)}</p>
      </div>
      <div className="card" style={{ marginTop: 12 }}>
        <h2>Orden de llenado</h2>
        {rows.map((r) => (
          <div key={r[0]} className="row" style={{ gap: 6, marginBottom: 6 }}>
            {r.map((o) => { const n = filled[o]; const idx = seq.indexOf(o);
              return <motion.span key={o + z} initial={{ scale: 0.6, opacity: 0.3 }} animate={{ scale: 1, opacity: 1, background: n ? (n === CAP[o[1]] ? '#4F46E5' : '#8C86F5') : '#EEF0F6', color: n ? '#fff' : '#555B7A' }}
                transition={{ delay: idx >= 0 ? idx * 0.12 : 0, type: 'spring' }}
                style={{ width: 62, height: 40, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '.9rem' }}>{o}{n ? prettyConfig('x' + o[1] + n).slice(2) : ''}</motion.span>; })}
          </div>
        ))}
        <p className="label" style={{ marginTop: 8, lineHeight: 1.5 }}>Se llena siguiendo las diagonales: {ORDER.slice(0, 11).join(' → ')} → …</p>
      </div>
    </>
  );
}

/* ---------- Glosario ---------- */
const GLOSARIO: [string, string][] = [
  ['Átomo', 'La partícula más pequeña de un elemento que conserva sus propiedades. Tiene núcleo (protones y neutrones) y electrones alrededor.'],
  ['Número atómico (Z)', 'Cantidad de protones del núcleo. Define de qué elemento se trata.'],
  ['Número de masa (A)', 'Suma de protones y neutrones del núcleo.'],
  ['Isótopo', 'Átomos del mismo elemento con distinto número de neutrones, como el carbono-12 y el carbono-14.'],
  ['Ion', 'Átomo con carga eléctrica porque ganó (anión, −) o perdió (catión, +) electrones.'],
  ['Electrones de valencia', 'Electrones de la última capa. Son los que participan en los enlaces.'],
  ['Regla del octeto', 'Los átomos tienden a completar 8 electrones en su última capa al unirse.'],
  ['Enlace covalente', 'Unión en la que dos átomos comparten pares de electrones.'],
  ['Enlace iónico', 'Unión entre iones de carga opuesta, cuando un metal cede electrones a un no metal.'],
  ['Estructura de Lewis', 'Dibujo de una molécula que muestra con puntos o líneas cómo se reparten los electrones de valencia.'],
  ['Molécula', 'Grupo de átomos unidos por enlaces covalentes, como H₂O o CO₂.'],
  ['Compuesto', 'Sustancia formada por dos o más elementos distintos combinados en proporciones fijas.'],
  ['Masa molar', 'Masa de un mol de una sustancia, en gramos por mol (g/mol).'],
  ['Mol', 'Cantidad de sustancia que tiene 6.022 × 10²³ partículas (número de Avogadro).'],
  ['Electronegatividad', 'Capacidad de un átomo para atraer los electrones de un enlace. El flúor es el más electronegativo.'],
  ['Periodo', 'Cada fila horizontal de la tabla. Indica cuántas capas de electrones tiene el átomo.'],
  ['Grupo o familia', 'Cada columna de la tabla. Sus elementos tienen propiedades químicas parecidas.'],
  ['Configuración electrónica', 'Forma en que se acomodan los electrones en los niveles y subniveles (s, p, d, f).'],
  ['Catión', 'Ion con carga positiva, como Na⁺.'],
  ['Anión', 'Ion con carga negativa, como Cl⁻.'],
];
function Glosario() {
  const [open, setOpen] = useState<number | null>(0);
  return <>{GLOSARIO.map(([t, d], i) => (
    <motion.button key={t} layout onClick={() => setOpen(open === i ? null : i)} className="card" style={{ display: 'block', width: '100%', textAlign: 'left', marginBottom: 8, padding: '14px 16px' }}>
      <span className="row" style={{ justifyContent: 'space-between' }}><b className="display" style={{ fontSize: '1.02rem', fontWeight: 600 }}>{t}</b><motion.span animate={{ rotate: open === i ? 90 : 0 }} aria-hidden="true">›</motion.span></span>
      {open === i && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ margin: '8px 0 0', fontSize: '.88rem', lineHeight: 1.45, fontWeight: 600, color: 'var(--ink2)' }}>{d}</motion.p>}
    </motion.button>
  ))}</>;
}

function Notas() {
  const { settings, push } = useApp();
  const list = Object.entries(settings.notes).filter(([, v]) => v.trim());
  if (!list.length) return <p className="card" style={{ fontWeight: 700, color: 'var(--muted)', lineHeight: 1.45 }}>Aún no tienes notas. Abre la ficha de cualquier elemento y escribe en “Mis notas”.</p>;
  return <>{list.map(([z, v]) => { const e = ELEMENTS[Number(z) - 1]; return (
    <button key={z} className="card row" style={{ width: '100%', textAlign: 'left', marginBottom: 8 }} onClick={() => push({ name: 'ficha', z: e.z })}>
      <span className="display" style={{ width: 46, height: 46, borderRadius: 14, background: CATS[e.c].bg, color: CATS[e.c].fg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, flexShrink: 0 }}>{e.s}</span>
      <span style={{ minWidth: 0 }}><b style={{ display: 'block' }}>{e.n}</b><span style={{ fontSize: '.82rem', fontWeight: 600, color: 'var(--ink2)' }}>{v.length > 90 ? v.slice(0, 90) + '…' : v}</span></span>
    </button>); })}</>;
}

function Ajustes() {
  const { settings, update, showToast } = useApp();
  return (
    <>
      <section className="card">
        <h2>Tamaño de letra</h2>
        <input type="range" min={0.9} max={1.25} step={0.05} value={settings.fontScale} onChange={(e) => update({ fontScale: Number(e.target.value) })} aria-label="Tamaño de letra" style={{ width: '100%' }} />
        <p className="label">{Math.round(settings.fontScale * 100)} %</p>
      </section>
      <section className="card">
        <label className="row" style={{ justifyContent: 'space-between' }}>
          <span><b style={{ display: 'block' }}>Animaciones</b><span className="label">Apágalas si el celular va lento</span></span>
          <input type="checkbox" checked={settings.motion} onChange={(e) => update({ motion: e.target.checked })} style={{ width: 26, height: 26 }} />
        </label>
      </section>
      <section className="card">
        <h2>Borrar datos</h2>
        <div className="row" style={{ flexWrap: 'wrap' }}>
          <button className="btn soft" onClick={() => { if (confirm('¿Borrar todos tus favoritos?')) { update({ favs: [] }); showToast('Favoritos borrados'); } }}>Borrar favoritos</button>
          <button className="btn soft" onClick={() => { if (confirm('¿Borrar todas tus notas? No se pueden recuperar.')) { update({ notes: {} }); showToast('Notas borradas'); } }}>Borrar notas</button>
        </div>
      </section>
    </>
  );
}

function Acerca() {
  return (
    <section className="card" style={{ lineHeight: 1.5, fontSize: '.9rem', fontWeight: 600 }}>
      <img src="./brand/essentia-logo.png" alt="Essentia-Ts, tabla periódica" style={{ display: 'block', width: '70%', margin: '0 auto 12px' }} />
      <p style={{ margin: '0 0 10px' }}>Tabla periódica interactiva para estudiantes de Telesecundaria. Funciona sin internet.</p>
      <p style={{ margin: '0 0 2px', textAlign: 'center', fontWeight: 800 }}>{AUTHOR}</p>
      <p className="label" style={{ marginBottom: 14, textAlign: 'center' }}>Versión {__APP_VERSION__}</p>
      <p style={{ margin: 0, color: 'var(--ink2)' }}>Datos de los elementos: proyecto Periodic-Table-JSON (Bowserinator), basado en Wikipedia, licencia CC BY-SA 3.0. Nombres en español y contenido educativo de Essentia Ts.</p>
    </section>
  );
}

/* ---------- Realidad aumentada: tarjetas e impresión ---------- */
function Tarjetas() {
  const { push, showToast } = useApp();
  const [sel, setSel] = useState<number[]>(CARD_IDS);
  const [copies, setCopies] = useState(1);
  const [busy, setBusy] = useState(false);
  const toggle = (id: number) => setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id].sort((a, b) => a - b)));
  const ids = sel.flatMap((id) => Array(copies).fill(id) as number[]);
  const sheets = Math.ceil(ids.length / 6);
  const print = async () => {
    if (!ids.length) { showToast('Elige al menos una tarjeta'); return; }
    setBusy(true);
    try { await printHtml(cardsHtml(ids), 'Tarjetas Essentia-Ts'); } catch { showToast('No se pudo abrir la impresión'); }
    setBusy(false);
  };
  return (
    <>
      <section className="card">
        <p style={{ margin: 0, fontSize: '.9rem', lineHeight: 1.5, fontWeight: 600 }}>
          Apunta la cámara a una tarjeta y la molécula aparece en 3D encima. Puedes juntar varias para compararlas.
          La tarjeta <b>Libre</b> muestra el compuesto que elijas.
        </p>
        <motion.button whileTap={{ scale: 0.96 }} className="btn block" style={{ marginTop: 12, background: 'linear-gradient(90deg, #8B5CF6, #EC4899)', color: '#fff' }} onClick={() => push({ name: 'ar' })}>Abrir la cámara</motion.button>
        <p className="label" style={{ marginTop: 10 }}>Consejos: buena luz, la tarjeta completa a la vista y sin doblar. También sirven mostradas en la pantalla de otro celular.</p>
      </section>

      <section className="card">
        <h2>Imprimir tarjetas</h2>
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <span style={{ fontWeight: 800, fontSize: '.9rem' }}>Copias de cada una</span>
          <div className="row" style={{ gap: 6 }}>
            <button className="btn soft" style={{ width: 44, height: 44, padding: 0, fontSize: '1.3rem' }} aria-label="Menos copias" onClick={() => setCopies(Math.max(1, copies - 1))}>−</button>
            <motion.span key={copies} initial={{ scale: 1.5 }} animate={{ scale: 1 }} className="display" style={{ width: 30, textAlign: 'center', fontSize: '1.3rem', fontWeight: 700 }}>{copies}</motion.span>
            <button className="btn soft" style={{ width: 44, height: 44, padding: 0, fontSize: '1.3rem' }} aria-label="Más copias" onClick={() => setCopies(Math.min(40, copies + 1))}>+</button>
          </div>
        </div>
        <div className="row" style={{ marginTop: 10, gap: 8 }}>
          <button className="chip" style={{ background: '#F1F2F8' }} onClick={() => setSel(CARD_IDS)}>Todas</button>
          <button className="chip" style={{ background: '#F1F2F8' }} onClick={() => setSel([])}>Ninguna</button>
          <span className="label" style={{ marginLeft: 'auto' }}>{sel.length} elegidas</span>
        </div>
        <motion.button whileTap={{ scale: 0.96 }} disabled={busy} className="btn primary block" style={{ marginTop: 12, opacity: ids.length ? 1 : 0.5 }} onClick={print}>
          {busy ? 'Abriendo…' : `Imprimir ${ids.length} tarjeta${ids.length === 1 ? '' : 's'} · ${sheets} hoja${sheets === 1 ? '' : 's'}`}
        </motion.button>
        <p className="label" style={{ marginTop: 8 }}>Se abre el menú de impresión del celular: elige tu impresora o “Guardar como PDF”. Imprime en tamaño carta, al 100 %.</p>
      </section>

      <p className="label" style={{ margin: '14px 8px 8px' }}>Toca una tarjeta para incluirla o quitarla de la impresión</p>
      <div className="grid2" style={{ gap: 10 }}>
        {CARD_IDS.map((id, i) => {
          const c = CARD_COMPOUND[id]; const on = sel.includes(id);
          return (
            <motion.button key={id} onClick={() => toggle(id)} aria-pressed={on} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0, scale: on ? 1 : 0.95 }} transition={{ delay: Math.min(i, 8) * 0.03 }}
              className="card" style={{ padding: 12, textAlign: 'center', position: 'relative', outline: on ? '3px solid var(--primary)' : 'none', opacity: on ? 1 : 0.6 }}>
              <span aria-hidden="true" style={{ position: 'absolute', top: 8, right: 8, width: 26, height: 26, borderRadius: '50%', background: on ? 'var(--primary)' : '#E3E6F3', color: '#fff', fontWeight: 900, fontSize: '.85rem', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1 }}>{on ? '✓' : ''}</span>
              <div style={{ width: '100%', aspectRatio: '1' }} dangerouslySetInnerHTML={{ __html: MARKER_SVG[id] }} />
              <b className="display" style={{ display: 'block', fontSize: '1.1rem', marginTop: 6 }}>{c ? c.f : 'Libre'}</b>
              <span className="label">{c ? c.name : 'El compuesto que elijas'}</span>
            </motion.button>
          );
        })}
      </div>
    </>
  );
}
