import { motion, AnimatePresence } from 'motion/react';
import { useState } from 'react';
import { CATS, ELEMENTS, FACTS, mass, prettyConfig, valence } from '../data/elements';
import { USES } from '../data/uses';
import { Bohr, Icon } from '../components/ui';
import { useApp } from '../lib/store';

const fmt = (v: number | null, unit: string) => (v == null ? 'Sin dato' : `${String(v).replace('-', '−')} ${unit}`);

export default function Ficha({ z }: { z: number }) {
  const { pop, replaceTop, push, settings, update, showToast } = useApp();
  const [dir, setDir] = useState(0);
  const e = ELEMENTS[z - 1];
  const cat = CATS[e.c];
  const neutrons = Math.round(mass(e)) - e.z;
  const fav = settings.favs.includes(z);
  const val = valence(e);
  const go = (d: number) => { const nz = z + d; if (nz < 1 || nz > 118) return; setDir(d); replaceTop({ name: 'ficha', z: nz }); };
  const prev = ELEMENTS[z - 2], next = ELEMENTS[z];

  return (
    <>
      <AnimatePresence mode="popLayout" custom={dir} initial={false}>
        <motion.div key={z} custom={dir}
          initial={{ x: dir * 60, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -dir * 60, opacity: 0 }} transition={{ type: 'spring', stiffness: 320, damping: 32 }}
          drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={0.25}
          onDragEnd={(_, i) => { if (i.offset.x < -80) go(1); else if (i.offset.x > 80) go(-1); }}>
          <div style={{ background: cat.bg, margin: 'calc(-18px - var(--safe-top)) -12px 0', padding: 'calc(18px + var(--safe-top)) 20px 24px', borderRadius: '0 0 32px 32px' }}>
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <button className="icon-btn" aria-label="Volver" onClick={pop}><Icon.back /></button>
              <div className="row" style={{ gap: 8 }}>
                <button className="icon-btn" aria-label="Comparar con otro elemento" onClick={() => push({ name: 'tool', tool: 'comparar' })}><Icon.compare /></button>
                <motion.button whileTap={{ scale: 1.3 }} className="icon-btn" aria-label={fav ? 'Quitar de favoritos' : 'Agregar a favoritos'} aria-pressed={fav}
                  style={{ color: fav ? '#D61F4E' : 'var(--ink)' }}
                  onClick={() => { update({ favs: fav ? settings.favs.filter((x) => x !== z) : [...settings.favs, z] }); showToast(fav ? 'Quitado de favoritos' : 'Agregado a favoritos'); }}>
                  <Icon.heart on={fav} />
                </motion.button>
              </div>
            </div>
            <div className="row" style={{ gap: 18, marginTop: 18 }}>
              <motion.div initial={{ scale: 0.6, rotate: -8 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 300, damping: 14 }}
                style={{ width: 110, height: 120, borderRadius: 24, background: '#fff', color: cat.fg, padding: '10px 12px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', flexShrink: 0 }}>
                <span style={{ fontSize: '.95rem', fontWeight: 800 }}>{e.z}</span>
                <span className="display" style={{ fontSize: '3.1rem', fontWeight: 700, lineHeight: 1, textAlign: 'center' }}>{e.s}</span>
                <span style={{ fontSize: '.75rem', fontWeight: 800, textAlign: 'center' }}>{e.m}</span>
              </motion.div>
              <div style={{ minWidth: 0 }}>
                <h1 style={{ margin: 0, fontSize: '2rem', fontWeight: 700, lineHeight: 1.05 }}>{e.n}</h1>
                <p style={{ margin: '4px 0 10px', fontSize: '.85rem', fontWeight: 700, color: 'var(--ink2)' }}>Masa atómica {e.m} g/mol</p>
                <span style={{ display: 'inline-block', padding: '5px 12px', borderRadius: 12, background: cat.fg, color: '#fff', fontSize: '.75rem', fontWeight: 800 }}>{cat.name} · {e.ph}</span>
              </div>
            </div>
          </div>

          <section className="card" style={{ marginTop: 16 }}>
            <h2>Modelo atómico de Bohr</h2>
            <div className="row" style={{ gap: 12, alignItems: 'center' }}>
              <Bohr shells={e.sh} p={e.z} n={neutrons} size={150} spin={settings.motion} />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, flex: 1 }}>
                <Pill bg="#FFE3E3" fg="#A11A1A" k="Protones" v={e.z} />
                <Pill bg="var(--primary-soft)" fg="#3730A3" k="Electrones" v={e.z} />
                <Pill bg="#E9EBF2" fg="var(--ink2)" k="Neutrones" v={neutrons} />
                <span className="label">Capas: {e.sh.map((n, i) => 'KLMNOPQ'[i] + n).join(' · ')}</span>
              </div>
            </div>
          </section>

          <section className="card">
            <h2>Propiedades</h2>
            <div className="grid2">
              <Stat k="Configuración" v={prettyConfig(e.cs)} wide />
              <Stat k="Electrones de valencia" v={val == null ? 'Variable' : String(val)} />
              <Stat k="Grupo · Periodo" v={`${e.g ?? (e.c === 'ln' ? 'Lantánido' : 'Actínido')} · ${e.p}`} />
              <Stat k="Electronegatividad" v={e.en == null ? 'Sin dato' : String(e.en)} />
              <Stat k="Bloque" v={e.b.toUpperCase()} />
              <Stat k="Punto de fusión" v={fmt(e.mp, '°C')} />
              <Stat k="Punto de ebullición" v={fmt(e.bp, '°C')} />
              <Stat k="Densidad" v={e.d == null ? 'Sin dato' : `${e.d} ${e.du.replace('cm3', 'cm³')}`} />
              <Stat k="Descubierto por" v={e.by || 'Conocido desde la antigüedad'} wide />
            </div>
          </section>

          <section className="card" style={{ background: 'var(--ok-soft)' }}>
            <h2 style={{ color: 'var(--ok-ink)' }}>¿Para qué sirve? ¿Dónde se usa?</h2>
            {(USES[z] || []).map((u, i) => (
              <motion.div key={u} className="row" initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 + i * 0.08 }} style={{ alignItems: 'flex-start', marginBottom: 6 }}>
                <span style={{ width: 22, height: 22, borderRadius: 8, background: '#fff', color: 'var(--ok-ink)', fontSize: '.72rem', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{i + 1}</span>
                <span style={{ fontSize: '.9rem', fontWeight: 700, lineHeight: 1.35, color: 'var(--ink2)' }}>{u}</span>
              </motion.div>
            ))}
          </section>

          {FACTS[z] && (
            <section className="card" style={{ background: 'var(--warm)' }}>
              <h2 style={{ color: 'var(--warm-ink)' }}>¿Sabías que…?</h2>
              <p style={{ margin: 0, fontSize: '.9rem', lineHeight: 1.45, fontWeight: 600 }}>{FACTS[z]}</p>
            </section>
          )}
          <section className="card">
            <h2>Mis notas</h2>
            <textarea value={settings.notes[z] || ''} placeholder="Escribe aquí lo que quieras recordar de este elemento"
              onChange={(ev) => update({ notes: { ...settings.notes, [z]: ev.target.value } })}
              style={{ width: '100%', minHeight: 80, border: '2px solid var(--line)', borderRadius: 14, padding: 10, fontSize: '.9rem', fontFamily: 'inherit', background: 'var(--bg)', resize: 'vertical', userSelect: 'text' }} />
          </section>
        </motion.div>
      </AnimatePresence>

      <div className="tabbar" style={{ position: 'sticky', left: 'auto', right: 'auto', bottom: 'calc(12px + var(--safe-bottom))', marginTop: 16, justifyContent: 'space-between', padding: '0 10px' }}>
        <button className="btn soft" style={{ height: 46, fontSize: '.8rem' }} disabled={!prev} onClick={() => go(-1)} aria-label="Elemento anterior">{prev ? <>← {prev.z} · {prev.n}</> : '—'}</button>
        <button className="btn soft" style={{ height: 46, fontSize: '.8rem' }} disabled={!next} onClick={() => go(1)} aria-label="Elemento siguiente">{next ? <>{next.n} · {next.z} →</> : '—'}</button>
      </div>
    </>
  );
}

function Pill({ bg, fg, k, v }: { bg: string; fg: string; k: string; v: number }) {
  return <div style={{ background: bg, color: fg, borderRadius: 14, padding: '8px 12px', fontWeight: 800, fontSize: '.82rem', display: 'flex', justifyContent: 'space-between' }}><span>{k}</span><span>{v}</span></div>;
}
function Stat({ k, v, wide }: { k: string; v: string; wide?: boolean }) {
  return <div className="stat" style={wide ? { gridColumn: '1 / -1' } : undefined}><p className="label">{k}</p><b>{v}</b></div>;
}
