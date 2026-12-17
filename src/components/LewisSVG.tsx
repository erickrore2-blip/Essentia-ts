import { motion } from 'motion/react';
import { lewis2d, type LewisLayout } from '../lib/geometry';
import type { Compound } from '../data/compounds';

const CELL = 58, PAD = 30;
const DIRS: [number, number][] = [[1, 0], [0, 1], [-1, 0], [0, -1]];
const sup = (q: number) => (q === 0 ? '' : (Math.abs(q) > 1 ? String(Math.abs(q)) : '') + (q > 0 ? '+' : '−'));

function Part({ L, ox, delay0 }: { L: LewisLayout; ox: number; delay0: number }) {
  const minX = Math.min(...L.atoms.map((a) => a.x)), minY = Math.min(...L.atoms.map((a) => a.y));
  const X = (x: number) => ox + (x - minX) * CELL, Y = (y: number) => PAD + (y - minY) * CELL;
  return (
    <g>
      {L.bonds.map(([i, j, o], k) => {
        const a = L.atoms[i], b = L.atoms[j]; const x1 = X(a.x), y1 = Y(a.y), x2 = X(b.x), y2 = Y(b.y);
        const len = Math.hypot(x2 - x1, y2 - y1); const ux = (x2 - x1) / len, uy = (y2 - y1) / len; const px = -uy, py = ux;
        const offs = o === 1 ? [0] : o === 2 ? [-4, 4] : [-7, 0, 7];
        return offs.map((off, m) => (
          <motion.line key={k + '-' + m} x1={x1 + ux * 16 + px * off} y1={y1 + uy * 16 + py * off} x2={x2 - ux * 16 + px * off} y2={y2 - uy * 16 + py * off}
            stroke="#1B1F3B" strokeWidth={2.6} strokeLinecap="round" initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }}
            transition={{ delay: delay0 + 0.25 + k * 0.08, duration: 0.35 }} />
        ));
      })}
      {L.atoms.map((a, i) => (
        <motion.g key={i} initial={{ opacity: 0, scale: 0.3 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: delay0 + i * 0.05, type: 'spring', stiffness: 400, damping: 18 }}
          style={{ transformOrigin: `${X(a.x)}px ${Y(a.y)}px` }}>
          <text x={X(a.x)} y={Y(a.y)} textAnchor="middle" dominantBaseline="central" fontFamily="Fredoka, sans-serif" fontWeight={700} fontSize={a.s.length > 1 ? 22 : 25} fill="#1B1F3B">{a.s}</text>
          {a.q !== 0 && <text x={X(a.x) + 15} y={Y(a.y) - 14} fontSize={13} fontWeight={800} fill="#B42318" fontFamily="Nunito, sans-serif">{sup(a.q)}</text>}
          {a.pairs.map((d) => {
            const [dx, dy] = DIRS[d]; const cx = X(a.x) + dx * 19, cy = Y(a.y) + dy * 19;
            return [-4, 4].map((s) => <circle key={d + '' + s} cx={cx + (dy !== 0 ? s : 0)} cy={cy + (dx !== 0 ? s : 0)} r={2.7} fill="#E0522B" />);
          })}
        </motion.g>
      ))}
    </g>
  );
}
const width = (L: LewisLayout) => (Math.max(...L.atoms.map((a) => a.x)) - Math.min(...L.atoms.map((a) => a.x))) * CELL;
const heightOf = (L: LewisLayout) => (Math.max(...L.atoms.map((a) => a.y)) - Math.min(...L.atoms.map((a) => a.y))) * CELL;

/** Estructura de Lewis automática: molécula, o iones entre corchetes con su carga. */
export default function LewisSVG({ c }: { c: Compound }) {
  if (c.kind === 'cov') {
    const L = lewis2d(c.g!); const w = width(L) + PAD * 2, h = heightOf(L) + PAD * 2;
    return <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label={`Estructura de Lewis de ${c.name}`} style={{ width: '100%', maxHeight: 320 }}><Part L={L} ox={PAD} delay0={0} /></svg>;
  }
  // Iónico: [ion]carga separados
  let x = 10; const parts: { L: LewisLayout; ox: number; w: number; h: number; n: number; q: number }[] = [];
  c.ions!.forEach((ion) => {
    const L = lewis2d(ion.g); const w = width(L); const nx = x + (ion.n > 1 ? 22 : 0) + 18;
    parts.push({ L, ox: nx + PAD - 18, w, h: heightOf(L), n: ion.n, q: ion.q }); x = nx + w + PAD * 2 + 10;
  });
  const H = Math.max(...parts.map((p) => p.h)) + PAD * 2; const W = x;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Estructura de Lewis de ${c.name}: iones`} style={{ width: '100%', maxHeight: 320 }}>
      {parts.map((p, i) => {
        const top = (H - p.h - PAD * 2) / 2; const left = p.ox - PAD + 6, right = p.ox + p.w + PAD - 6;
        return (
          <g key={i} transform={`translate(0 ${top})`}>
            {p.n > 1 && <text x={left - 14} y={PAD + p.h / 2} textAnchor="middle" dominantBaseline="central" fontFamily="Fredoka, sans-serif" fontWeight={700} fontSize={24} fill="#4338CA">{p.n}</text>}
            <path d={`M${left + 6} 6 H${left} V${p.h + PAD * 2 - 6} H${left + 6}`} fill="none" stroke="#555B7A" strokeWidth={2} />
            <path d={`M${right - 6} 6 H${right} V${p.h + PAD * 2 - 6} H${right - 6}`} fill="none" stroke="#555B7A" strokeWidth={2} />
            <text x={right + 3} y={14} fontSize={15} fontWeight={800} fill={p.q > 0 ? '#6D28D9' : '#15803D'} fontFamily="Nunito, sans-serif">{sup(p.q)}</text>
            <Part L={{ ...p.L, atoms: p.L.atoms.map((a) => (p.L.atoms.length === 1 ? { ...a, q: 0 } : a)) }} ox={p.ox} delay0={i * 0.3} />
          </g>
        );
      })}
    </svg>
  );
}
