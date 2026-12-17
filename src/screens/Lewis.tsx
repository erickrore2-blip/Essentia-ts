import { motion, AnimatePresence } from 'motion/react';
import { useState } from 'react';
import { TOPICS } from '../data/lewis';
import { BackHeader, LewisView } from '../components/ui';
import { useApp } from '../lib/store';

export default function Lewis({ topic = 0 }: { topic?: number }) {
  const { pop } = useApp();
  const [ti, setTi] = useState(topic);
  const [step, setStep] = useState(1);
  const t = TOPICS[ti];
  const done = step >= t.steps.length;
  const pick = (i: number) => { setTi(i); setStep(1); };

  return (
    <>
      <BackHeader title="Estructuras de Lewis" sub={`Tema ${ti + 1} de ${TOPICS.length}`} />
      <div className="chips">
        {TOPICS.map((x, i) => <button key={i} className={'chip' + (i === ti ? ' on' : '')} onClick={() => pick(i)}>{x.short}</button>)}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={ti} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.25 }}>
          <section className="card">
            <h2 style={{ fontSize: '1.35rem' }}>{t.title}</h2>
            <p style={{ margin: 0, fontSize: '.9rem', lineHeight: 1.5, fontWeight: 600, color: 'var(--ink2)' }}>{t.text}</p>
            <div style={{ marginTop: 14, background: 'var(--bg)', borderRadius: 18, padding: '16px 8px 10px' }}>
              <LewisView items={t.ex} id={'t' + ti} />
              <p style={{ margin: '6px 0 0', textAlign: 'center', fontSize: '.8rem', fontWeight: 800, color: 'var(--muted)' }}>{t.exName}</p>
            </div>
          </section>
          <section className="card">
            <h2>Resuélvelo paso a paso</h2>
            <p className="label" style={{ marginBottom: 12, fontSize: '.82rem' }}>{t.task}</p>
            <AnimatePresence initial={false}>
              {t.steps.slice(0, step).map((s, i) => (
                <motion.div key={i} className="row" style={{ alignItems: 'flex-start', marginBottom: 10, overflow: 'hidden' }}
                  initial={{ opacity: 0, height: 0, x: -20 }} animate={{ opacity: 1, height: 'auto', x: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 26 }}>
                  <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.1, type: 'spring' }}
                    style={{ width: 28, height: 28, borderRadius: '50%', background: i === step - 1 ? 'var(--primary)' : 'var(--primary-soft)', color: i === step - 1 ? '#fff' : '#3730A3', fontSize: '.8rem', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{i + 1}</motion.span>
                  <p style={{ margin: '3px 0 0', fontSize: '.9rem', lineHeight: 1.45, fontWeight: 700 }}>{s}</p>
                </motion.div>
              ))}
            </AnimatePresence>
            <motion.button whileTap={{ scale: 0.97 }} className={'btn block ' + (done ? 'ok' : 'primary')}
              onClick={() => (done ? (ti < TOPICS.length - 1 ? pick(ti + 1) : pop()) : setStep(step + 1))}>
              {done ? (ti < TOPICS.length - 1 ? '¡Listo! Siguiente tema →' : '¡Terminaste los 6 temas!') : 'Ver siguiente paso'}
            </motion.button>
          </section>
        </motion.div>
      </AnimatePresence>
      <button className="btn block" style={{ marginTop: 12, background: 'var(--warm)', color: 'var(--warm-ink)' }} onClick={pop}>Practícalo en el laboratorio →</button>
    </>
  );
}
