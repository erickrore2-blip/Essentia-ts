import { lonePairs, type Compound, type Graph } from '../data/compounds';

export type V3 = [number, number, number];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
/** Rota v alrededor del eje unitario k un ángulo t (Rodrigues). */
const rot = (v: V3, k: V3, t: number): V3 => add(add(mul(v, Math.cos(t)), mul(cross(k, v), Math.sin(t))), mul(k, dot(k, v) * (1 - Math.cos(t))));
function rotBetween(v: V3, from: V3, to: V3): V3 {
  const c = dot(from, to);
  if (c > 0.9999) return v;
  if (c < -0.9999) { let ax = cross(from, [1, 0, 0]); if (Math.hypot(...ax) < 0.1) ax = cross(from, [0, 1, 0]); return rot(v, norm(ax), Math.PI); }
  return rot(v, norm(cross(from, to)), Math.acos(c));
}

const T = (deg: number): V3 => [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180), 0];
const TEMPLATES: Record<number, V3[]> = {
  1: [[1, 0, 0]],
  2: [[1, 0, 0], [-1, 0, 0]],
  3: [T(0), T(120), T(240)],
  4: [norm([1, 1, 1]), norm([1, -1, -1]), norm([-1, 1, -1]), norm([-1, -1, 1])],
  5: [[0, 0, 1], [0, 0, -1], T(0), T(120), T(240)],
  6: [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]],
};
export const RADIUS: Record<string, number> = { H: 31, C: 76, N: 71, O: 66, F: 57, S: 105, P: 107, Cl: 102, Br: 120, I: 139, Na: 166, K: 203, Mg: 141, Ca: 176, Al: 121, Fe: 132 };
export const CPK: Record<string, string> = { H: '#F4F5FA', C: '#3A3F55', N: '#3060E8', O: '#E8383D', F: '#8EDB6A', S: '#F2C92E', P: '#F08A24', Cl: '#2BB24C', Br: '#A8322A', I: '#8A2BB8', Na: '#9B6BF2', K: '#7C4DDB', Mg: '#2F9E5A', Ca: '#3E8E6B', Al: '#B8A0A8', Fe: '#D9772B' };

export interface Mol3D { atoms: { s: string; p: V3; q: number }[]; bonds: [number, number, number][]; lone: { p: V3; d: V3 }[] }

function neighbors(g: Graph) {
  const nb: { j: number; o: number }[][] = g.a.map(() => []);
  g.b.forEach(([x, y, o]) => { nb[x].push({ j: y, o }); nb[y].push({ j: x, o }); });
  nb.forEach((l) => l.sort((u, v) => (g.a[u.j] === 'H' ? 1 : 0) - (g.a[v.j] === 'H' ? 1 : 0) || v.o - u.o));
  return nb;
}
const SCALE = 1 / 100; // pm → unidades de la escena

/** Coloca los átomos en 3D con la geometría de VSEPR (los pares libres ocupan su lugar). */
export function layout3d(g: Graph, origin: V3 = [0, 0, 0]): Mol3D {
  const nb = neighbors(g);
  const n = g.a.length;
  const pos: (V3 | null)[] = Array(n).fill(null);
  const lone: { p: V3; d: V3 }[] = [];
  let root = 0;
  for (let k = 0; k < n; k++) if (nb[k].length > nb[root].length || (g.a[root] === 'H' && g.a[k] !== 'H')) root = k;
  pos[root] = origin;
  const queue: { k: number; from: number; dirIn: V3 | null; ref: V3 | null }[] = [{ k: root, from: -1, dirIn: null, ref: null }];
  while (queue.length) {
    const { k, from, dirIn, ref } = queue.shift()!;
    const lp = lonePairs(g, k);
    const dom = Math.max(1, Math.min(6, nb[k].length + lp));
    let dirs = TEMPLATES[dom].map((v) => [...v] as V3);
    if (dirIn) {
      const back = mul(dirIn, -1);
      dirs = dirs.map((v) => rotBetween(v, dirs[0], back));
      if (ref && dirs.length > 1) {
        const want = sub(ref, mul(back, dot(ref, back))); const have = sub(dirs[1], mul(back, dot(dirs[1], back)));
        if (Math.hypot(...want) > 1e-3 && Math.hypot(...have) > 1e-3) {
          const a = norm(want), h = norm(have);
          const ang = Math.atan2(dot(cross(h, a), back), dot(h, a));
          dirs = dirs.map((v) => rot(v, back, ang));
        }
      }
      dirs = dirs.slice(1);
    }
    const kids = nb[k].filter((x) => x.j !== from);
    kids.forEach((x, i) => {
      if (pos[x.j]) return;
      const d = dirs[i] || norm([Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5]);
      const L = ((RADIUS[g.a[k]] ?? 80) + (RADIUS[g.a[x.j]] ?? 80)) * SCALE * (x.o === 3 ? 0.8 : x.o === 2 ? 0.88 : 1);
      pos[x.j] = add(pos[k]!, mul(d, L));
      queue.push({ k: x.j, from: k, dirIn: d, ref: dirIn });
    });
    for (let i = kids.length; i < dirs.length; i++) lone.push({ p: pos[k]!, d: dirs[i] });
  }
  return { atoms: g.a.map((s, i) => ({ s, p: pos[i] || origin, q: g.q[i] })), bonds: g.b, lone };
}

function fib(n: number): V3[] {
  if (n === 1) return [[0, 0, 0]];
  return Array.from({ length: n }, (_, i) => {
    const y = 1 - (2 * (i + 0.5)) / n, r = Math.sqrt(1 - y * y), t = i * 2.39996;
    return [Math.cos(t) * r, y, Math.sin(t) * r] as V3;
  });
}

/** Compuestos iónicos: red cristalina (sales 1:1 de iones simples) o una unidad de fórmula. */
export function ionic3d(c: Compound): Mol3D & { crystal: boolean } {
  const ions = c.ions!;
  const out: Mol3D = { atoms: [], bonds: [], lone: [] };
  const simple = ions.length === 2 && ions.every((x) => x.n === 1 && x.g.a.length === 1);
  if (simple) {
    const [A, B] = ions; const d = ((RADIUS[A.g.a[0]] ?? 100) + (RADIUS[B.g.a[0]] ?? 100)) * SCALE * 0.95;
    for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) {
      const ion = (x + y + z) % 2 === 0 ? A : B;
      out.atoms.push({ s: ion.g.a[0], p: [x * d, y * d, z * d], q: ion.q });
    }
    return { ...out, crystal: true };
  }
  const units: { g: Graph; q: number }[] = [];
  ions.forEach((x) => { for (let i = 0; i < x.n; i++) units.push({ g: x.g, q: x.q }); });
  const cat = units.filter((u) => u.q > 0), an = units.filter((u) => u.q < 0);
  const [inner, outer] = cat.length <= an.length ? [cat, an] : [an, cat];
  const place = (list: typeof units, pts: V3[], r: number) => list.forEach((u, i) => {
    const center = mul(pts[i], r);
    const m = layout3d(u.g, center); const off = out.atoms.length;
    m.atoms.forEach((a) => out.atoms.push(a));
    m.bonds.forEach(([x, y, o]) => out.bonds.push([x + off, y + off, o]));
  });
  place(inner, inner.length === 1 ? [[0, 0, 0]] : (TEMPLATES[Math.min(6, inner.length)] || fib(inner.length)), inner.length === 1 ? 0 : 1.6);
  place(outer, TEMPLATES[outer.length] || fib(outer.length), inner.length === 1 ? 2.6 : 3.6);
  return { ...out, crystal: false };
}

/* ---------------- Lewis en 2D (cuadrícula) ---------------- */
export interface LewisAtom { s: string; x: number; y: number; q: number; pairs: number[] }
export interface LewisLayout { atoms: LewisAtom[]; bonds: [number, number, number][] }
const D2: [number, number][] = [[1, 0], [0, 1], [-1, 0], [0, -1]]; // derecha, abajo, izquierda, arriba

export function lewis2d(g: Graph): LewisLayout {
  const nb = neighbors(g); const n = g.a.length;
  const pos: ([number, number] | null)[] = Array(n).fill(null);
  const used = new Set<string>(); const sides: Set<number>[] = g.a.map(() => new Set());
  let root = 0; for (let k = 0; k < n; k++) if (nb[k].length > nb[root].length || (g.a[root] === 'H' && g.a[k] !== 'H')) root = k;
  // Con 2 o más átomos pesados, empezar por un extremo de la cadena más larga para dibujarla en línea recta.
  const heavy = g.a.map((s) => s !== 'H');
  if (heavy.filter(Boolean).length >= 2) {
    const far = (start: number) => { const dist = Array(n).fill(-1); dist[start] = 0; const q = [start]; let last = start;
      while (q.length) { const k = q.shift()!; last = k; for (const x of nb[k]) if (heavy[x.j] && dist[x.j] < 0) { dist[x.j] = dist[k] + 1; q.push(x.j); } }
      let best = start; dist.forEach((d, i) => { if (d > dist[best]) best = i; }); return best ?? last; };
    root = far(far(heavy.indexOf(true)));
  }
  pos[root] = [0, 0]; used.add('0,0');
  const queue: { k: number; from: number; inDir: number }[] = [{ k: root, from: -1, inDir: -1 }];
  while (queue.length) {
    const { k, from, inDir } = queue.shift()!;
    const pref = inDir < 0 ? [0, 2, 3, 1] : [inDir, (inDir + 1) % 4, (inDir + 3) % 4];
    if (inDir >= 0) sides[k].add((inDir + 2) % 4);
    const branch = (j: number, p: number): number => 1 + nb[j].filter((t) => t.j !== p && g.a[t.j] !== 'H').reduce((a, t) => a + branch(t.j, j), 0);
    const kids = nb[k].filter((t) => t.j !== from).sort((u, v) => (g.a[v.j] === 'H' ? 0 : branch(v.j, k)) - (g.a[u.j] === 'H' ? 0 : branch(u.j, k)));
    for (const x of kids) {
      if (pos[x.j]) continue;
      let dir = pref.find((d) => !sides[k].has(d) && !used.has(`${pos[k]![0] + D2[d][0]},${pos[k]![1] + D2[d][1]}`));
      if (dir === undefined) dir = [0, 1, 2, 3].find((d) => !sides[k].has(d)) ?? 0;
      let p: [number, number] = [pos[k]![0] + D2[dir][0], pos[k]![1] + D2[dir][1]];
      while (used.has(`${p[0]},${p[1]}`)) p = [p[0] + D2[dir][0], p[1] + D2[dir][1]];
      pos[x.j] = p; used.add(`${p[0]},${p[1]}`); sides[k].add(dir);
      queue.push({ k: x.j, from: k, inDir: dir });
    }
  }
  const atoms = g.a.map((s, k) => {
    const lp = lonePairs(g, k); const free = [3, 1, 2, 0].filter((d) => !sides[k].has(d));
    return { s, x: pos[k]![0], y: pos[k]![1], q: g.q[k], pairs: free.slice(0, lp) };
  });
  return { atoms, bonds: g.b };
}
