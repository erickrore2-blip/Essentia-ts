import { motion, AnimatePresence } from 'motion/react';
import type { ReactNode } from 'react';
import type { LItem } from '../data/lewis';
import { useApp, type Tab } from '../lib/store';

const S = { width: 22, height: 22, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true };
export const Icon = {
  grid: () => <svg {...S}><rect x="3" y="3" width="7" height="7" rx="2" /><rect x="14" y="3" width="7" height="7" rx="2" /><rect x="3" y="14" width="7" height="7" rx="2" /><rect x="14" y="14" width="7" height="7" rx="2" /></svg>,
  search: () => <svg {...S}><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>,
  flask: () => <svg {...S}><path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3" /><path d="M7.5 15h9" /></svg>,
  star: () => <svg {...S}><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" /></svg>,
  menu: () => <svg {...S}><path d="M4 7h16M4 12h16M4 17h10" /></svg>,
  back: () => <svg {...S} strokeWidth={2.4}><path d="M15 5l-7 7 7 7" /></svg>,
  next: () => <svg {...S} strokeWidth={2.4}><path d="M9 5l7 7-7 7" /></svg>,
  heart: ({ on }: { on?: boolean }) => <svg {...S} fill={on ? 'currentColor' : 'none'}><path d="M12 20s-7-4.4-9-8.8C1.6 8 3.7 4.5 7.2 4.5c2 0 3.5 1.1 4.8 2.9 1.3-1.8 2.8-2.9 4.8-2.9 3.5 0 5.6 3.5 4.2 6.7C19 15.6 12 20 12 20z" /></svg>,
  compare: () => <svg {...S}><rect x="3" y="5" width="7" height="14" rx="2" /><rect x="14" y="5" width="7" height="14" rx="2" /></svg>,
  atom: () => <svg {...S} strokeWidth={1.8}><ellipse cx="12" cy="12" rx="10" ry="4" /><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)" /><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)" /><circle cx="12" cy="12" r="1.8" fill="currentColor" stroke="none" /></svg>,
};

const TABS: { id: Tab; label: string; icon: () => ReactNode }[] = [
  { id: 'tabla', label: 'Tabla', icon: Icon.grid },
  { id: 'buscar', label: 'Buscar', icon: Icon.search },
  { id: 'lab', label: 'Lab', icon: Icon.flask },
  { id: 'quiz', label: 'Quiz', icon: Icon.star },
  { id: 'mas', label: 'Más', icon: Icon.menu },
];

export function TabBar() {
  const { tab, setTab } = useApp();
  return (
    <nav className="tabbar" aria-label="Secciones">
      {TABS.map((t) => (
        <button key={t.id} className={'tab' + (tab === t.id ? ' on' : '')} onClick={() => setTab(t.id)} aria-current={tab === t.id ? 'page' : undefined}>
          {tab === t.id && <motion.span layoutId="tab-pill" className="tab-pill" transition={{ type: 'spring', stiffness: 500, damping: 36 }} />}
          <motion.span animate={{ scale: tab === t.id ? 1.12 : 1, y: tab === t.id ? -1 : 0 }} transition={{ type: 'spring', stiffness: 500, damping: 22 }}>{t.icon()}</motion.span>
          <span>{t.label}</span>
        </button>
      ))}
    </nav>
  );
}

export function BackHeader({ title, sub, right }: { title: string; sub?: string; right?: ReactNode }) {
  const { pop } = useApp();
  return (
    <div className="row" style={{ margin: '0 8px 12px' }}>
      <button className="icon-btn" aria-label="Volver" onClick={pop}><Icon.back /></button>
      <div style={{ flex: 1, minWidth: 0 }}>
        <h1 style={{ margin: 0, fontSize: '1.45rem', fontWeight: 700, lineHeight: 1.1 }}>{title}</h1>
        {sub && <p className="label" style={{ marginTop: 2 }}>{sub}</p>}
      </div>
      {right}
    </div>
  );
}

const lone = (v?: string) => v === '··' || v === ':' || v === '·';

/** Estructura de Lewis animada: los átomos aparecen uno a uno y los enlaces se “dibujan”. */
export function LewisView({ items, id }: { items: LItem[]; id: string }) {
  return (
    <div className="lewis" key={id}>
      {items.map((it, i) => it.kind === 'bond' ? (
        <motion.span key={i} className="l-bond" initial={{ scaleX: 0, opacity: 0 }} animate={{ scaleX: 1, opacity: 1 }} transition={{ delay: 0.12 * i + 0.1, duration: 0.3 }}>{it.bond}</motion.span>
      ) : (
        <motion.div key={i} className="l-atom" initial={{ scale: 0.3, opacity: 0, y: 10 }} animate={{ scale: 1, opacity: 1, y: 0 }} transition={{ type: 'spring', stiffness: 420, damping: 18, delay: 0.12 * i }}>
          <Slot pos="top" v={it.t} delay={0.12 * i + 0.35} />
          <div className="row" style={{ gap: 0 }}>
            <Side v={it.l} delay={0.12 * i + 0.4} />
            <span className="l-sym" style={{ color: it.color || 'var(--ink)' }}>{it.s}</span>
            {it.q && <span className="l-q" style={{ color: it.color || 'var(--ink)' }}>{it.q}</span>}
            <Side v={it.r} delay={0.12 * i + 0.45} />
          </div>
          <Slot pos="bot" v={it.b} delay={0.12 * i + 0.5} />
        </motion.div>
      ))}
    </div>
  );
}
function Slot({ v, pos, delay }: { v?: string; pos: 'top' | 'bot'; delay: number }) {
  return <motion.span className={`l-slot ${pos}${lone(v) ? ' pair' : ''}`} initial={{ opacity: 0, y: pos === 'top' ? -8 : 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }}>{v || ''}</motion.span>;
}
function Side({ v, delay }: { v?: string; delay: number }) {
  return <motion.span className="l-side" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay }}>{v || ''}</motion.span>;
}

/** Modelo de Bohr con electrones girando en sus capas. */
export function Bohr({ shells, p, n, size = 200, spin = true }: { shells: number[]; p: number; n: number; size?: number; spin?: boolean }) {
  const c = size / 2;
  const nucleus = size * 0.13;
  const maxR = c - 8;
  const count = shells.length;
  const radii = shells.map((_, i) => count === 1 ? nucleus + (maxR - nucleus) * 0.55 : nucleus + 10 + ((maxR - nucleus - 10) * (i + 0.6)) / (count - 0.4));
  const dot = Math.max(4, Math.min(7, size / 32));
  return (
    <div role="img" aria-label={`Modelo de Bohr: ${shells.join(', ')} electrones por capa`} style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      {radii.map((r, i) => (
        <div key={'o' + i} style={{ position: 'absolute', left: c - r, top: c - r, width: r * 2, height: r * 2, borderRadius: '50%', border: '2px solid #D5D9EC' }} />
      ))}
      {radii.map((r, i) => (
        <motion.div key={'e' + i + '-' + shells[i]} style={{ position: 'absolute', left: c - r, top: c - r, width: r * 2, height: r * 2 }}
          initial={{ rotate: 0, scale: 0.6, opacity: 0 }} animate={{ rotate: spin ? (i % 2 ? -360 : 360) : 0, scale: 1, opacity: 1 }}
          transition={{ rotate: { duration: 8 + i * 4, ease: 'linear', repeat: Infinity }, scale: { delay: 0.08 * i, type: 'spring' }, opacity: { delay: 0.08 * i } }}>
          {Array.from({ length: shells[i] }).map((_, j) => {
            const a = (2 * Math.PI * j) / shells[i] - Math.PI / 2;
            return <span key={j} style={{ position: 'absolute', left: r + r * Math.cos(a) - dot, top: r + r * Math.sin(a) - dot, width: dot * 2, height: dot * 2, borderRadius: '50%', background: 'var(--primary)', boxShadow: '0 0 6px rgba(79,70,229,.6)' }} />;
          })}
        </motion.div>
      ))}
      <motion.div animate={{ scale: [1, 1.06, 1] }} transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
        style={{ position: 'absolute', left: c - nucleus, top: c - nucleus, width: nucleus * 2, height: nucleus * 2, borderRadius: '50%', background: 'radial-gradient(circle at 35% 35%, #E2563A, #B4301A)', color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: Math.max(9, size / 18), fontWeight: 800, lineHeight: 1.15 }}>
        <span>{p} p⁺</span><span>{n} n</span>
      </motion.div>
    </div>
  );
}

export function Sheet({ open, onClose, children }: { open: boolean; onClose: () => void; children: ReactNode }) {
  return (
    <AnimatePresence>
      {open && <>
        <motion.div className="sheet-back" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
        <motion.div className="sheet" initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', stiffness: 380, damping: 38 }}
          drag="y" dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0, bottom: 0.6 }} onDragEnd={(_, i) => { if (i.offset.y > 120 || i.velocity.y > 600) onClose(); }}>
          <div className="grabber" />
          {children}
        </motion.div>
      </>}
    </AnimatePresence>
  );
}

/** Lluvia breve de confeti para celebrar una respuesta correcta. */
export function Confetti({ burst }: { burst: number }) {
  const colors = ['#4F46E5', '#22B573', '#FFB020', '#E5484D', '#2F9BD6', '#B1126A'];
  if (!burst) return null;
  return (
    <div key={burst} aria-hidden="true" style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden', zIndex: 50 }}>
      {Array.from({ length: 36 }).map((_, i) => {
        const x = (i * 37) % 100, dx = ((i * 53) % 40) - 20, rot = (i * 97) % 360;
        return <motion.span key={i} initial={{ x: `${x}vw`, y: -20, rotate: 0, opacity: 1 }} animate={{ y: '85vh', x: `calc(${x}vw + ${dx}px)`, rotate: rot + 360, opacity: 0 }}
          transition={{ duration: 1.4 + (i % 5) * 0.15, ease: 'easeIn', delay: (i % 6) * 0.03 }}
          style={{ position: 'absolute', top: 0, left: 0, width: 8, height: 12, borderRadius: 2, background: colors[i % colors.length] }} />;
      })}
    </div>
  );
}
