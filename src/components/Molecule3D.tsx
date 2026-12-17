import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CPK, RADIUS, type Mol3D } from '../lib/geometry';

const labelCache = new Map<string, THREE.Texture>();
function label(s: string, dark: boolean) {
  const key = s + dark;
  if (labelCache.has(key)) return labelCache.get(key)!;
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d')!;
  x.font = 'bold 64px Fredoka, Nunito, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillStyle = dark ? '#1B1F3B' : '#FFFFFF'; x.fillText(s, 64, 68);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; labelCache.set(key, t); return t;
}
const easeOutBack = (t: number) => { const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };

export default function Molecule3D({ mol, crystal, showLone, animate, height = 300 }: { mol: Mol3D; crystal?: boolean; showLone: boolean; animate: boolean; height?: number }) {
  const box = useRef<HTMLDivElement>(null);
  const loneGroup = useRef<THREE.Group | null>(null);

  useEffect(() => { if (loneGroup.current) loneGroup.current.visible = showLone; }, [showLone]);

  useEffect(() => {
    const el = box.current!; const w = el.clientWidth || 340;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio)); renderer.setSize(w, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping;
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(40, w / height, 0.1, 100);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x8a8fb0, 1.4));
    const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(4, 6, 8); scene.add(key);
    const rim = new THREE.DirectionalLight(0xb9a6ff, 1.0); rim.position.set(-6, -3, -4); scene.add(rim);

    // Centrar la molécula
    const c = new THREE.Vector3(); mol.atoms.forEach((a) => c.add(new THREE.Vector3(...a.p))); c.divideScalar(mol.atoms.length || 1);
    const P = mol.atoms.map((a) => new THREE.Vector3(...a.p).sub(c));
    let R = 0.8; P.forEach((p, i) => { R = Math.max(R, p.length() + radiusOf(mol.atoms[i].s, crystal)); });
    cam.position.set(0, 0, R * 3.1); cam.lookAt(0, 0, 0);

    const root = new THREE.Group(); scene.add(root);
    const sphereGeo = new THREE.SphereGeometry(1, 48, 32);
    const labels: THREE.Sprite[] = [];
    const atomMeshes = mol.atoms.map((a, i) => {
      const r = radiusOf(a.s, crystal);
      const m = new THREE.Mesh(sphereGeo, new THREE.MeshPhysicalMaterial({ color: CPK[a.s] || '#999', roughness: 0.32, metalness: 0.05, clearcoat: 0.6, clearcoatRoughness: 0.25 }));
      m.scale.setScalar(r); root.add(m);
      const lab = new THREE.Sprite(new THREE.SpriteMaterial({ map: label(a.s, ['H', 'F', 'S', 'Al'].includes(a.s)), depthTest: true, transparent: true }));
      lab.scale.setScalar(1.15); lab.renderOrder = 2; m.add(lab); labels.push(lab);
      // posición inicial dispersa para la animación de formación
      const start = new THREE.Vector3().randomDirection().multiplyScalar(R * 2.2 + 1);
      return { m, target: P[i], start, delay: i * 0.06 };
    });

    const bondMeshes: { m: THREE.Object3D; delay: number }[] = [];
    const cylGeo = new THREE.CylinderGeometry(1, 1, 1, 20);
    const bondMat = new THREE.MeshStandardMaterial({ color: '#C9CCDD', roughness: 0.45, transparent: true });
    mol.bonds.forEach(([x, y, o]) => {
      const a = P[x], b = P[y]; const dir = new THREE.Vector3().subVectors(b, a); const len = dir.length();
      let perp = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, 0, 1)); if (perp.length() < 1e-3) perp = new THREE.Vector3(1, 0, 0); perp.normalize();
      const g = new THREE.Group();
      const offs = o === 1 ? [0] : o === 2 ? [-0.09, 0.09] : [-0.13, 0, 0.13];
      offs.forEach((off) => {
        const cyl = new THREE.Mesh(cylGeo, bondMat); cyl.scale.set(o === 1 ? 0.075 : 0.05, len, o === 1 ? 0.075 : 0.05);
        cyl.position.copy(a).addScaledVector(dir, 0.5).addScaledVector(perp, off);
        cyl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize()); g.add(cyl);
      });
      root.add(g); bondMeshes.push({ m: g, delay: mol.atoms.length * 0.06 + 0.5 });
    });

    const lg = new THREE.Group(); loneGroup.current = lg; lg.visible = showLone; root.add(lg);
    const lobeMat = new THREE.MeshStandardMaterial({ color: '#FF7A59', transparent: true, opacity: 0.35, roughness: 0.6, depthWrite: false });
    mol.lone.forEach(({ p, d }) => {
      const at = new THREE.Vector3(...p).sub(c); const dir = new THREE.Vector3(...d).normalize();
      const lobe = new THREE.Mesh(sphereGeo, lobeMat); lobe.scale.set(0.16, 0.3, 0.16);
      lobe.position.copy(at).addScaledVector(dir, 0.55); lobe.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir); lg.add(lobe);
      [-0.07, 0.07].forEach((s) => { const e = new THREE.Mesh(sphereGeo, new THREE.MeshStandardMaterial({ color: '#E0522B' })); e.scale.setScalar(0.045);
        const side = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, 0, 1)); if (side.length() < 1e-3) side.set(1, 0, 0); side.normalize();
        e.position.copy(at).addScaledVector(dir, 0.62).addScaledVector(side, s); lg.add(e); });
    });

    const controls = new OrbitControls(cam, renderer.domElement);
    controls.enableDamping = true; controls.enablePan = false; controls.autoRotate = true; controls.autoRotateSpeed = 2.2;
    controls.minDistance = R * 1.4; controls.maxDistance = R * 6;
    const stopSpin = () => { controls.autoRotate = false; };
    renderer.domElement.addEventListener('pointerdown', stopSpin);

    const t0 = performance.now(); let raf = 0;
    const tick = () => {
      const t = animate ? (performance.now() - t0) / 1000 : 99;
      atomMeshes.forEach(({ m, target, start, delay }) => {
        const k = Math.min(1, Math.max(0, (t - delay) / 0.9));
        m.position.lerpVectors(start, target, easeOutBack(k)); m.visible = k > 0;
      });
      bondMeshes.forEach(({ m, delay }) => { const k = Math.min(1, Math.max(0, (t - delay) / 0.4)); m.scale.setScalar(k || 0.0001); m.visible = k > 0; });
      // la letra de cada átomo se asoma por el lado que mira a la cámara (las de atrás quedan ocultas)
      atomMeshes.forEach(({ m }, i) => { labels[i].position.copy(cam.position).sub(m.position).normalize().multiplyScalar(1.02); });
      controls.update(); renderer.render(scene, cam); raf = requestAnimationFrame(tick);
    };
    tick();
    const onResize = () => { const nw = el.clientWidth || w; renderer.setSize(nw, height); cam.aspect = nw / height; cam.updateProjectionMatrix(); };
    window.addEventListener('resize', onResize);
    return () => {
      cancelAnimationFrame(raf); window.removeEventListener('resize', onResize); controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', stopSpin);
      scene.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { (m.material as THREE.Material).dispose(); } });
      sphereGeo.dispose(); cylGeo.dispose(); renderer.dispose(); el.removeChild(renderer.domElement);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mol, crystal, animate, height]);

  return <div ref={box} role="img" aria-label="Modelo 3D: arrastra para girarlo, pellizca para acercar" style={{ width: '100%', height, touchAction: 'none' }} />;
}

function radiusOf(s: string, crystal?: boolean) {
  const r = RADIUS[s] ?? 90;
  return crystal ? 0.28 + r * 0.0016 : 0.2 + r * 0.0022;
}
