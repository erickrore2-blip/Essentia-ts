import * as THREE from 'three';
import { CPK, RADIUS, ionic3d, layout3d } from './geometry';
import type { Compound } from '../data/compounds';

const sphere = new THREE.SphereGeometry(1, 32, 24);
const cyl = new THREE.CylinderGeometry(1, 1, 1, 16);
const bondMat = new THREE.MeshStandardMaterial({ color: '#D7DAE8', roughness: 0.4 });
const mats = new Map<string, THREE.Material>();
const mat = (s: string) => {
  if (!mats.has(s)) mats.set(s, new THREE.MeshPhysicalMaterial({ color: CPK[s] || '#999', roughness: 0.3, clearcoat: 0.6, clearcoatRoughness: 0.25 }));
  return mats.get(s)!;
};

/** Modelo de bolitas y barras de un compuesto, centrado en el origen. Devuelve también su radio. */
export function buildMolecule(c: Compound): { group: THREE.Group; radius: number } {
  const crystal = c.kind === 'ion' ? ionic3d(c) : null;
  const mol = crystal ?? layout3d(c.g!);
  const isCrystal = !!crystal?.crystal;
  const center = new THREE.Vector3();
  mol.atoms.forEach((a) => center.add(new THREE.Vector3(...a.p)));
  center.divideScalar(mol.atoms.length || 1);
  const P = mol.atoms.map((a) => new THREE.Vector3(...a.p).sub(center));
  const group = new THREE.Group();
  let radius = 0.6;
  mol.atoms.forEach((a, i) => {
    const r = isCrystal ? 0.28 + (RADIUS[a.s] ?? 90) * 0.0016 : 0.2 + (RADIUS[a.s] ?? 90) * 0.0022;
    const m = new THREE.Mesh(sphere, mat(a.s)); m.scale.setScalar(r); m.position.copy(P[i]); group.add(m);
    radius = Math.max(radius, P[i].length() + r);
  });
  mol.bonds.forEach(([x, y, o]) => {
    const a = P[x], b = P[y]; const dir = new THREE.Vector3().subVectors(b, a); const len = dir.length();
    let perp = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, 0, 1)); if (perp.length() < 1e-3) perp = new THREE.Vector3(1, 0, 0); perp.normalize();
    (o === 1 ? [0] : o === 2 ? [-0.09, 0.09] : [-0.13, 0, 0.13]).forEach((off) => {
      const m = new THREE.Mesh(cyl, bondMat); m.scale.set(o === 1 ? 0.075 : 0.05, len, o === 1 ? 0.075 : 0.05);
      m.position.copy(a).addScaledVector(dir, 0.5).addScaledVector(perp, off);
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize()); group.add(m);
    });
  });
  return { group, radius };
}
