import { motion } from 'motion/react';
import { useMemo, useState } from 'react';
import { CATS, ELEMENTS, mass, type El } from '../data/elements';
import { Icon } from '../components/ui';
import { useApp } from '../lib/store';

const fold = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
type SortKey = 'z' | 'n' | 'm' | 'en' | 'mp' | 'c';
const SORTS: { k: SortKey; label: string; show: (e: El) => string }[] = [
  { k: 'z', label: 'Número', show: (e) => `${e.m} g/mol` },
  { k: 'n', label: 'Nombre', show: (e) => `${e.m} g/mol` },
  { k: 'm', label: 'Masa', show: (e) => `${e.m} g/mol` },
  { k: 'en', label: 'Electroneg.', show: (e) => (e.en == null ? 'Sin dato' : String(e.en)) },
  { k: 'mp', label: 'Fusión', show: (e) => (e.mp == null ? 'Sin dato' : `${e.mp} °C`) },
  { k: 'c', label: 'Familia', show: (e) => `${e.m} g/mol` },
];

export default function Buscar() {
  const { push, settings } = useApp();
  const [q, setQ] = useState('');
  const [by, setBy] = useState<SortKey>('z');
  const [asc, setAsc] = useState(true);
  const [onlyFav, setOnlyFav] = useState(false);
  const sort = SORTS.find((s) => s.k === by)!;

  const rows = useMemo(() => {
    const f = fold(q.trim());
    const list = ELEMENTS.filter((e) => (!onlyFav || settings.favs.includes(e.z)) &&
      (!f || fold(e.n).includes(f) || fold(e.s) === f || String(e.z) === f || fold(CATS[e.c].name).includes(f)));
    const val = (e: El): number | string | null => by === 'n' ? e.n : by === 'm' ? mass(e) : by === 'en' ? e.en : by === 'mp' ? e.mp : by === 'c' ? CATS[e.c].name : e.z;
    return [...list].sort((a, b) => {
      const va = val(a), vb = val(b);
      if (va == null) return 1; if (vb == null) return -1;
      const d = typeof va === 'string' ? va.localeCompare(vb as string, 'es') : (va as number) - (vb as number);
      return asc ? d : -d;
    });
  }, [q, by, asc, onlyFav, settings.favs]);

  return (
    <>
      <h1 className="title">Buscar</h1>
      <label className="row card" style={{ padding: '0 16px', height: 52, borderRadius: 16 }}>
        <span style={{ color: 'var(--muted)', display: 'flex' }}><Icon.search /></span>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nombre, símbolo, número o familia" aria-label="Buscar elemento"
          style={{ flex: 1, border: 'none', outline: 'none', fontSize: '1rem', fontWeight: 700, background: 'transparent' }} />
        {q && <button onClick={() => setQ('')} aria-label="Borrar búsqueda" style={{ fontWeight: 800, color: 'var(--muted)', fontSize: '1.2rem', width: 32, height: 44 }}>×</button>}
      </label>
      <p className="label" style={{ margin: '14px 8px 6px' }}>Ordenar por</p>
      <div className="chips">
        {SORTS.map((s) => <button key={s.k} className={'chip' + (by === s.k ? ' on' : '')} onClick={() => setBy(s.k)}>{s.label}</button>)}
        <button className="chip" onClick={() => setAsc(!asc)} aria-label="Cambiar orden">{asc ? '↑ Menor a mayor' : '↓ Mayor a menor'}</button>
        <button className={'chip' + (onlyFav ? ' on' : '')} onClick={() => setOnlyFav(!onlyFav)}>♥ Favoritos</button>
      </div>
      <p className="label" style={{ margin: '0 8px 8px' }}>{rows.length} resultados</p>
      <motion.div layout>
        {rows.map((e, i) => {
          const c = CATS[e.c];
          return (
            <motion.button layout="position" key={e.z} onClick={() => push({ name: 'ficha', z: e.z })}
              initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: Math.min(i, 12) * 0.025 }} whileTap={{ scale: 0.97 }}
              className="row" style={{ width: '100%', textAlign: 'left', padding: '10px 12px', marginBottom: 8, background: '#fff', borderRadius: 18, gap: 14 }}>
              <span className="display" style={{ width: 50, height: 50, borderRadius: 16, background: c.bg, color: c.fg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.25rem', fontWeight: 700, flexShrink: 0 }}>{e.s}</span>
              <span style={{ flex: 1, minWidth: 0 }}>
                <span style={{ display: 'block', fontSize: '1rem', fontWeight: 800 }}>{e.n}</span>
                <span style={{ display: 'block', fontSize: '.75rem', fontWeight: 700, color: c.fg }}>{c.name}</span>
              </span>
              <span style={{ textAlign: 'right' }}>
                <span style={{ display: 'block', fontSize: '.85rem', fontWeight: 800 }}>{sort.show(e)}</span>
                <span style={{ display: 'block', fontSize: '.7rem', fontWeight: 700, color: 'var(--muted)' }}>Z = {e.z}</span>
              </span>
            </motion.button>
          );
        })}
        {!rows.length && <p className="card" style={{ textAlign: 'center', fontWeight: 700, color: 'var(--muted)' }}>{onlyFav ? 'Aún no tienes favoritos: toca el corazón en la ficha de un elemento.' : 'No encontré ese elemento. Revisa cómo lo escribiste.'}</p>}
      </motion.div>
    </>
  );
}
