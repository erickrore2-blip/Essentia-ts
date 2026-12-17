/**
 * Pantalla de inicio común para todas las apps "Ts" (Telesecundaria).
 * 1) Entra el logotipo de Telesecundaria (public/ts-brand/logo.png).
 * 2) Entra el logotipo de la app (`appMark`) con su nombre.
 * Para otra app Ts: copia la carpeta ts-brand y cambia solo las props.
 */
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState, type ReactNode } from 'react';

const TS_LOGO = './ts-brand/logo.png';

export default function Splash({ appMark, wordmark, tagline, onDone }: { appMark: string; wordmark: ReactNode; tagline?: string; onDone: () => void }) {
  const [phase, setPhase] = useState<0 | 1>(0);
  const [tsOk, setTsOk] = useState(true);
  useEffect(() => {
    const a = window.setTimeout(() => setPhase(1), 1700);
    const b = window.setTimeout(onDone, 3900);
    return () => { window.clearTimeout(a); window.clearTimeout(b); };
  }, [onDone]);

  return (
    <motion.div onClick={onDone} exit={{ opacity: 0, scale: 1.06, filter: 'blur(8px)' }} transition={{ duration: 0.5, ease: 'easeInOut' }}
      style={{ position: 'fixed', inset: 0, zIndex: 100, background: 'radial-gradient(circle at 50% 42%, #FFFFFF 0%, #F3F2FB 75%)', overflow: 'hidden' }}>
      <AnimatePresence mode="wait">
        {phase === 0 ? (
          <motion.div key="ts" exit={{ opacity: 0, scale: 0.85, filter: 'blur(6px)' }} transition={{ duration: 0.35 }} style={center}>
            {[0, 1, 2].map((i) => (
              <motion.span key={i} aria-hidden="true" initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 2.4, opacity: [0, 0.3, 0] }}
                transition={{ delay: 0.35 + i * 0.3, duration: 1.4, ease: 'easeOut' }} style={{ ...ring, borderColor: '#1B5E3B' }} />
            ))}
            <motion.div initial={{ scale: 0.3, opacity: 0, rotate: -12, filter: 'blur(12px)' }} animate={{ scale: 1, opacity: 1, rotate: 0, filter: 'blur(0px)' }}
              transition={{ type: 'spring', stiffness: 170, damping: 14 }} style={{ width: 170, height: 170, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden', borderRadius: 24 }}>
              {tsOk
                ? <img src={TS_LOGO} alt="Telesecundaria" onError={() => setTsOk(false)} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                : <span style={{ width: 150, height: 150, borderRadius: '50%', background: '#1B5E3B', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Fredoka, sans-serif', fontSize: 64, fontWeight: 700 }}>Ts</span>}
              <motion.span aria-hidden="true" initial={{ x: -230 }} animate={{ x: 230 }} transition={{ delay: 0.7, duration: 0.75, ease: 'easeInOut' }}
                style={{ position: 'absolute', width: 56, height: 240, background: 'linear-gradient(90deg, transparent, rgba(255,255,255,.8), transparent)', transform: 'rotate(20deg)' }} />
            </motion.div>
            <div aria-label="Telesecundaria" style={{ display: 'flex', marginTop: 22 }}>
              {'Telesecundaria'.split('').map((ch, i) => (
                <motion.span key={i} aria-hidden="true" initial={{ y: 22, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.55 + i * 0.035, type: 'spring', stiffness: 400, damping: 20 }}
                  style={{ fontFamily: 'Nunito, sans-serif', fontWeight: 800, fontSize: 19, letterSpacing: 2.5, color: '#1E2A44', textTransform: 'uppercase' }}>{ch}</motion.span>
              ))}
            </div>
          </motion.div>
        ) : (
          <motion.div key="app" style={center}>
            <div style={{ position: 'relative', width: 210, height: 210, marginTop: '-4vh' }}>
              {/* Halo de colores del logotipo */}
              <motion.span aria-hidden="true" initial={{ scale: 0, opacity: 0 }} animate={{ scale: [0, 1.3, 1.05], opacity: [0, 0.5, 0.3] }} transition={{ duration: 1.1 }}
                style={{ position: 'absolute', inset: -40, borderRadius: '50%', background: 'conic-gradient(from 0deg, #8B5CF6, #EC4899, #FB923C, #22D3EE, #6366F1, #8B5CF6)', filter: 'blur(44px)' }} />
              <motion.img src={appMark} alt="" initial={{ scale: 0, rotate: -200, opacity: 0, filter: 'blur(10px)' }}
                animate={{ scale: [0, 1.12, 1], rotate: [-200, 10, 0], opacity: 1, filter: 'blur(0px)' }}
                transition={{ duration: 1.05, times: [0, 0.7, 1], ease: [0.2, 0.9, 0.3, 1] }}
                style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />
              {/* Electrones que dan una vuelta alrededor del logotipo */}
              {['#F472B6', '#22D3EE', '#FBBF24'].map((c, i) => (
                <motion.span key={i} aria-hidden="true" initial={{ rotate: i * 120, opacity: 0 }} animate={{ rotate: i * 120 + 360, opacity: [0, 1, 1, 0] }}
                  transition={{ duration: 1.6, delay: 0.45 + i * 0.12, ease: 'easeInOut' }} style={{ position: 'absolute', inset: -18 }}>
                  <span style={{ position: 'absolute', top: -6, left: 'calc(50% - 7px)', width: 14, height: 14, borderRadius: '50%', background: c, boxShadow: `0 0 14px ${c}` }} />
                </motion.span>
              ))}
            </div>
            <motion.div initial={{ y: 26, opacity: 0, letterSpacing: '8px' }} animate={{ y: 0, opacity: 1, letterSpacing: '1px' }} transition={{ delay: 0.55, duration: 0.6, ease: 'easeOut' }}
              style={{ marginTop: 26, position: 'relative' }}>{wordmark}</motion.div>
            {tagline && <motion.p initial={{ opacity: 0, letterSpacing: '1px' }} animate={{ opacity: 1, letterSpacing: '5px' }} transition={{ delay: 0.95, duration: 0.7 }}
              style={{ margin: '8px 0 0', fontFamily: 'Nunito, sans-serif', fontWeight: 700, fontSize: 14, color: '#1E2A44', textTransform: 'uppercase', position: 'relative' }}>{tagline}</motion.p>}
            <motion.div initial={{ width: 0 }} animate={{ width: 140 }} transition={{ delay: 0.6, duration: 1.4, ease: 'easeInOut' }}
              style={{ position: 'absolute', bottom: 'calc(48px + env(safe-area-inset-bottom, 0px))', height: 4, borderRadius: 2, background: 'linear-gradient(90deg, #8B5CF6, #EC4899, #FB923C)' }} />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

const center = { position: 'absolute' as const, inset: 0, display: 'flex', flexDirection: 'column' as const, alignItems: 'center', justifyContent: 'center' };
const ring = { position: 'absolute' as const, top: 'calc(50% - 40px)', left: '50%', width: 180, height: 180, marginLeft: -90, marginTop: -90, borderRadius: '50%', border: '2px solid' };
