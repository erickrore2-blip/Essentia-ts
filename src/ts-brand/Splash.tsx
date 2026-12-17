/**
 * Pantalla de inicio común de las apps "Ts": el logotipo propio de cada app animado,
 * con el autor y la versión abajo. Para otra app: copia la carpeta ts-brand y cambia las props.
 */
import { motion } from 'motion/react';
import { useEffect, type ReactNode } from 'react';

export const AUTHOR = 'Profr. Erick Emmanuel';

export default function Splash({ appMark, wordmark, tagline, version, colors, onDone }: {
  appMark: string; wordmark: ReactNode; tagline?: string; version: string; colors: string[]; onDone: () => void;
}) {
  useEffect(() => { const t = window.setTimeout(onDone, 3000); return () => window.clearTimeout(t); }, [onDone]);
  const conic = `conic-gradient(from 0deg, ${[...colors, colors[0]].join(', ')})`;

  return (
    <motion.div onClick={onDone} exit={{ opacity: 0, scale: 1.06, filter: 'blur(8px)' }} transition={{ duration: 0.5, ease: 'easeInOut' }}
      style={{ position: 'fixed', inset: 0, zIndex: 100, background: 'radial-gradient(circle at 50% 42%, #FFFFFF 0%, #F3F2FB 75%)', overflow: 'hidden', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ position: 'relative', width: 210, height: 210, marginTop: '-6vh' }}>
        {/* Halo de colores del logotipo */}
        <motion.span aria-hidden="true" initial={{ scale: 0, opacity: 0, rotate: 0 }} animate={{ scale: [0, 1.3, 1.05], opacity: [0, 0.5, 0.3], rotate: 120 }} transition={{ duration: 1.4 }}
          style={{ position: 'absolute', inset: -40, borderRadius: '50%', background: conic, filter: 'blur(44px)' }} />
        {/* Ondas */}
        {[0, 1].map((i) => (
          <motion.span key={i} aria-hidden="true" initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 2.2, opacity: [0, 0.35, 0] }}
            transition={{ delay: 0.75 + i * 0.3, duration: 1.3, ease: 'easeOut' }} style={{ position: 'absolute', inset: 0, borderRadius: '50%', border: `2px solid ${colors[0]}` }} />
        ))}
        <motion.img src={appMark} alt="" initial={{ scale: 0, rotate: -200, opacity: 0, filter: 'blur(10px)' }}
          animate={{ scale: [0, 1.12, 1], rotate: [-200, 10, 0], opacity: 1, filter: 'blur(0px)' }}
          transition={{ duration: 1.05, times: [0, 0.7, 1], ease: [0.2, 0.9, 0.3, 1] }}
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />
        {/* Electrones que dan una vuelta alrededor del logotipo */}
        {colors.slice(1, 4).map((c, i) => (
          <motion.span key={i} aria-hidden="true" initial={{ rotate: i * 120, opacity: 0 }} animate={{ rotate: i * 120 + 360, opacity: [0, 1, 1, 0] }}
            transition={{ duration: 1.6, delay: 0.45 + i * 0.12, ease: 'easeInOut' }} style={{ position: 'absolute', inset: -18 }}>
            <span style={{ position: 'absolute', top: -6, left: 'calc(50% - 7px)', width: 14, height: 14, borderRadius: '50%', background: c, boxShadow: `0 0 14px ${c}` }} />
          </motion.span>
        ))}
      </div>
      <motion.div initial={{ y: 26, opacity: 0, letterSpacing: '8px' }} animate={{ y: 0, opacity: 1, letterSpacing: '1px' }} transition={{ delay: 0.55, duration: 0.6, ease: 'easeOut' }}
        style={{ marginTop: 26 }}>{wordmark}</motion.div>
      {tagline && <motion.p initial={{ opacity: 0, letterSpacing: '1px' }} animate={{ opacity: 1, letterSpacing: '5px' }} transition={{ delay: 0.95, duration: 0.7 }}
        style={{ margin: '8px 0 0', fontFamily: 'Nunito, sans-serif', fontWeight: 700, fontSize: 14, color: '#1E2A44', textTransform: 'uppercase' }}>{tagline}</motion.p>}
      <motion.div initial={{ width: 0 }} animate={{ width: 140 }} transition={{ delay: 0.6, duration: 1.6, ease: 'easeInOut' }}
        style={{ marginTop: 34, height: 4, borderRadius: 2, background: `linear-gradient(90deg, ${colors.join(', ')})` }} />
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.3, duration: 0.5 }}
        style={{ position: 'absolute', bottom: 'calc(34px + env(safe-area-inset-bottom, 0px))', textAlign: 'center', fontFamily: 'Nunito, sans-serif' }}>
        <div style={{ fontSize: 13, fontWeight: 800, color: '#33405E' }}>{AUTHOR}</div>
        <div style={{ fontSize: 11, fontWeight: 700, color: '#555B7A', marginTop: 2 }}>Versión {version}</div>
      </motion.div>
    </motion.div>
  );
}
