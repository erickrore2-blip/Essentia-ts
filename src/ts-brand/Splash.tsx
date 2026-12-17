/**
 * Pantalla de inicio común para todas las apps "Ts" (Telesecundaria).
 * Copia esta carpeta (ts-brand) a cada app nueva y cambia solo `appName` y `tagline`.
 * El logotipo vive en public/ts-brand/logo.png.
 */
import { motion } from 'motion/react';
import { useEffect, useState } from 'react';

const LOGO = './ts-brand/logo.png';

export default function Splash({ appName, tagline, onDone }: { appName: string; tagline?: string; onDone: () => void }) {
  const [logoOk, setLogoOk] = useState(true);
  useEffect(() => { const t = window.setTimeout(onDone, 2900); return () => window.clearTimeout(t); }, [onDone]);
  const word = 'Telesecundaria';

  return (
    <motion.div onClick={onDone} exit={{ opacity: 0, scale: 1.08, filter: 'blur(6px)' }} transition={{ duration: 0.45, ease: 'easeInOut' }}
      style={{ position: 'fixed', inset: 0, zIndex: 100, background: 'radial-gradient(circle at 50% 42%, #FFFFFF 0%, #F2F3FB 70%)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
      {/* Ondas que salen del logotipo */}
      {[0, 1, 2].map((i) => (
        <motion.span key={i} aria-hidden="true" initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 2.6, opacity: [0, 0.35, 0] }}
          transition={{ delay: 0.5 + i * 0.35, duration: 1.6, ease: 'easeOut' }}
          style={{ position: 'absolute', top: '42%', left: '50%', width: 180, height: 180, marginLeft: -90, marginTop: -90, borderRadius: '50%', border: '2px solid #4F46E5' }} />
      ))}
      <motion.div initial={{ scale: 0.3, opacity: 0, rotate: -12, filter: 'blur(12px)' }} animate={{ scale: 1, opacity: 1, rotate: 0, filter: 'blur(0px)' }}
        transition={{ type: 'spring', stiffness: 160, damping: 14, mass: 0.9 }}
        style={{ width: 168, height: 168, display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: '-6vh' }}>
        {logoOk
          ? <img src={LOGO} alt="Telesecundaria" onError={() => setLogoOk(false)} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
          : <span style={{ width: 150, height: 150, borderRadius: '50%', background: '#1B5E3B', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Fredoka, sans-serif', fontSize: 64, fontWeight: 700 }}>Ts</span>}
        {/* Destello que cruza el logotipo */}
        <motion.span aria-hidden="true" initial={{ x: -220 }} animate={{ x: 220 }} transition={{ delay: 0.9, duration: 0.8, ease: 'easeInOut' }}
          style={{ position: 'absolute', width: 60, height: 220, background: 'linear-gradient(90deg, transparent, rgba(255,255,255,.75), transparent)', transform: 'rotate(20deg)', pointerEvents: 'none' }} />
      </motion.div>
      <div aria-label={word} style={{ display: 'flex', marginTop: 22 }}>
        {word.split('').map((ch, i) => (
          <motion.span key={i} aria-hidden="true" initial={{ y: 24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.75 + i * 0.035, type: 'spring', stiffness: 400, damping: 20 }}
            style={{ fontFamily: 'Nunito, sans-serif', fontWeight: 800, fontSize: 18, letterSpacing: 2, color: '#33405E', textTransform: 'uppercase' }}>{ch}</motion.span>
        ))}
      </div>
      <motion.h1 initial={{ y: 30, opacity: 0, scale: 0.9 }} animate={{ y: 0, opacity: 1, scale: 1 }} transition={{ delay: 1.35, type: 'spring', stiffness: 260, damping: 18 }}
        style={{ margin: '14px 0 0', fontFamily: 'Fredoka, sans-serif', fontSize: 38, fontWeight: 700, color: '#4F46E5' }}>{appName}</motion.h1>
      {tagline && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.7 }} style={{ margin: '4px 0 0', fontFamily: 'Nunito, sans-serif', fontWeight: 700, fontSize: 14, color: '#555B7A' }}>{tagline}</motion.p>}
      <motion.div initial={{ width: 0 }} animate={{ width: 120 }} transition={{ delay: 1.5, duration: 1.2, ease: 'easeInOut' }}
        style={{ position: 'absolute', bottom: 'calc(48px + env(safe-area-inset-bottom, 0px))', height: 4, borderRadius: 2, background: '#4F46E5' }} />
    </motion.div>
  );
}
