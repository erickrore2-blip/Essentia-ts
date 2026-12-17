import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { BY_KEY, COMPOUNDS, type Compound } from '../data/compounds';
import { CARD_COMPOUND, CARD_IDS } from '../data/arCards';
import { buildMolecule } from '../lib/molMesh';
import { Icon, Sheet } from '../components/ui';
import { useApp } from '../lib/store';

/* La librería de marcadores (js-aruco2, MIT) va incluida en la app: public/vendor/aruco. */
type Corner = { x: number; y: number };
interface Marker { id: number; corners: Corner[]; hammingDistance: number }
interface ArLib { AR: { Detector: new (c: object) => { detect: (img: ImageData) => Marker[] } }; POS: { Posit: new (size: number, f: number) => { pose: (c: Corner[]) => { bestRotation: number[][]; bestTranslation: number[] } } } }
let libPromise: Promise<ArLib> | null = null;
function loadLib(): Promise<ArLib> {
  const w = window as unknown as ArLib & Record<string, unknown>;
  if (!libPromise) libPromise = ['cv.js', 'aruco.js', 'svd.js', 'posit1.js'].reduce((p, f) => p.then(() => new Promise<void>((ok, bad) => {
    const s = document.createElement('script'); s.src = './vendor/aruco/' + f; s.onload = () => ok(); s.onerror = () => bad(new Error(f)); document.head.appendChild(s);
  })), Promise.resolve()).then(() => w);
  return libPromise;
}

const DET_W = 480;

export default function ARView({ initial }: { initial?: string }) {
  const { pop } = useApp();
  const stage = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [status, setStatus] = useState<'loading' | 'running' | 'denied' | 'error'>('loading');
  const [seen, setSeen] = useState<number[]>([]);
  const [freeKey, setFreeKey] = useState(initial && BY_KEY[initial] ? initial : 'H2O1');
  const [pick, setPick] = useState(false);
  const [info, setInfo] = useState<Compound | null>(null);
  const [spin, setSpin] = useState(true);
  const freeRef = useRef(freeKey); freeRef.current = freeKey;
  const spinRef = useRef(spin); spinRef.current = spin;

  useEffect(() => {
    let stream: MediaStream | null = null; let raf = 0; let alive = true;
    let renderer: THREE.WebGLRenderer | null = null;
    (async () => {
      try {
        const lib = await loadLib();
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
        if (!alive) { stream.getTracks().forEach((t) => t.stop()); return; }
        const v = video.current!; v.srcObject = stream; v.muted = true; v.setAttribute('playsinline', ''); await v.play();
        const vw = v.videoWidth || 640, vh = v.videoHeight || 480;
        const dw = DET_W, dh = Math.round((DET_W * vh) / vw);
        const f = dw * 0.85; // distancia focal aproximada en píxeles de la imagen de detección
        const canvas = document.createElement('canvas'); canvas.width = dw; canvas.height = dh;
        const ctx2d = canvas.getContext('2d', { willReadFrequently: true })!;
        const detector = new lib.AR.Detector({ dictionaryName: 'ARUCO_MIP_36h12', maxHammingDistance: 2 });
        const posit = new lib.POS.Posit(1, f);

        // Escena de three.js encima del video, con el mismo encuadre
        const outer = stage.current!; const box = document.createElement('div'); box.style.position = 'absolute'; outer.appendChild(box); box.appendChild(v);
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setPixelRatio(Math.min(2, window.devicePixelRatio)); renderer.outputColorSpace = THREE.SRGBColorSpace;
        box.appendChild(renderer.domElement); Object.assign(renderer.domElement.style, { position: 'absolute', inset: '0', width: '100%', height: '100%' });
        const scene = new THREE.Scene();
        const cam = new THREE.PerspectiveCamera((2 * Math.atan(dh / 2 / f) * 180) / Math.PI, dw / dh, 0.05, 100);
        scene.add(new THREE.HemisphereLight(0xffffff, 0x8a8fb0, 1.5));
        const sun = new THREE.DirectionalLight(0xffffff, 2); sun.position.set(2, 3, 5); scene.add(sun);
        // Encuadre tipo "cover": video y escena 3D comparten el mismo recuadro, así la molécula cae justo sobre la tarjeta
        const fit = () => {
          const W = outer.clientWidth, H = outer.clientHeight, a = vw / vh;
          const w = W / H > a ? W : H * a, h = W / H > a ? W / a : H;
          Object.assign(box.style, { width: w + 'px', height: h + 'px', left: (W - w) / 2 + 'px', top: (H - h) / 2 + 'px' });
          renderer!.setSize(w, h, false);
        };
        fit(); window.addEventListener('resize', fit);

        // Un "ancla" por tarjeta; dentro va la molécula de pie sobre la tarjeta
        const anchors = new Map<number, { anchor: THREE.Group; holder: THREE.Group; key: string; last: number; tPos: THREE.Vector3; tRot: THREE.Quaternion; shown: number }>();
        const makeAnchor = (id: number) => {
          const anchor = new THREE.Group(); const holder = new THREE.Group(); anchor.add(holder); scene.add(anchor);
          const shadow = new THREE.Mesh(new THREE.CircleGeometry(0.42, 40), new THREE.MeshBasicMaterial({ color: '#1B1F3B', transparent: true, opacity: 0.18, depthWrite: false }));
          anchor.add(shadow);
          const a = { anchor, holder, key: '', last: 0, tPos: new THREE.Vector3(), tRot: new THREE.Quaternion(), shown: 0 };
          anchors.set(id, a); return a;
        };
        const setCompound = (a: ReturnType<typeof makeAnchor>, c: Compound) => {
          if (a.key === c.key) return;
          a.holder.clear(); const { group, radius } = buildMolecule(c);
          const s = 0.5 / radius; group.scale.setScalar(s); group.position.z = 0.5 + 0.05; a.holder.add(group); a.key = c.key; a.shown = 0;
        };
        setStatus('running');
        const euler = new THREE.Euler();
        let lastSeenSig = '';
        const tick = () => {
          if (!alive) return;
          ctx2d.drawImage(v, 0, 0, dw, dh);
          const now = performance.now();
          let found: Marker[] = [];
          try { found = detector.detect(ctx2d.getImageData(0, 0, dw, dh)).filter((m) => CARD_IDS.includes(m.id)); } catch { found = []; }
          for (const m of found) {
            const c = m.id === 0 ? BY_KEY[freeRef.current] : CARD_COMPOUND[m.id]; if (!c) continue;
            const a = anchors.get(m.id) ?? makeAnchor(m.id); setCompound(a, c);
            const pose = posit.pose(m.corners.map((p) => ({ x: p.x - dw / 2, y: dh / 2 - p.y })));
            const R = pose.bestRotation, t = pose.bestTranslation;
            euler.set(-Math.asin(-R[1][2]), -Math.atan2(R[0][2], R[2][2]), Math.atan2(R[1][0], R[1][1]));
            a.tRot.setFromEuler(euler); a.tPos.set(t[0], t[1], -t[2]);
            if (now - a.last > 400) { a.anchor.position.copy(a.tPos); a.anchor.quaternion.copy(a.tRot); }
            a.last = now;
          }
          anchors.forEach((a, id) => {
            const visible = now - a.last < 350;
            a.anchor.visible = visible;
            if (!visible) return;
            a.anchor.position.lerp(a.tPos, 0.45); a.anchor.quaternion.slerp(a.tRot, 0.45);
            a.shown = Math.min(1, a.shown + 0.06); const k = a.shown; const pop = 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2);
            a.holder.scale.setScalar(Math.max(0.001, pop));
            if (spinRef.current) a.holder.rotation.z += 0.012;
            void id;
          });
          const sig = [...anchors.entries()].filter(([, a]) => a.anchor.visible).map(([id]) => id).sort((x, y) => x - y).join(',');
          if (sig !== lastSeenSig) { lastSeenSig = sig; setSeen(sig ? sig.split(',').map(Number) : []); }
          renderer!.render(scene, cam);
          raf = requestAnimationFrame(tick);
        };
        tick();
        return () => window.removeEventListener('resize', fit);
      } catch (e) {
        const name = (e as { name?: string }).name;
        setStatus(name === 'NotAllowedError' || name === 'SecurityError' ? 'denied' : 'error');
      }
    })();
    return () => {
      alive = false; cancelAnimationFrame(raf); stream?.getTracks().forEach((t) => t.stop());
      if (renderer) { renderer.dispose(); renderer.domElement.remove(); }
    };
  }, []);

  const free = BY_KEY[freeKey];
  return (
    <div style={{ position: 'absolute', inset: 0, background: '#000', overflow: 'hidden' }}>
      <div ref={stage} style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
        <video ref={video} playsInline muted style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'fill' }} />
      </div>

      <div className="row" style={{ position: 'absolute', top: 'calc(14px + var(--safe-top))', left: 12, right: 12 }}>
        <button className="icon-btn" aria-label="Volver" onClick={pop}><Icon.back /></button>
        <div style={{ flex: 1, background: 'rgba(255,255,255,.9)', borderRadius: 14, padding: '8px 12px' }}>
          <b style={{ display: 'block', fontSize: '.9rem' }}>Realidad aumentada</b>
          <span className="label">{seen.length ? `${seen.length} tarjeta${seen.length > 1 ? 's' : ''} a la vista` : 'Apunta la cámara a una tarjeta'}</span>
        </div>
        <button className="icon-btn" aria-pressed={spin} aria-label={spin ? 'Detener giro' : 'Girar moléculas'} onClick={() => setSpin(!spin)} style={{ fontSize: '1.1rem', color: spin ? 'var(--primary)' : 'var(--muted)' }}>⟳</button>
      </div>

      {status !== 'running' && (
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
          <div className="card" style={{ textAlign: 'center', maxWidth: 320 }}>
            {status === 'loading' && <p style={{ margin: 0, fontWeight: 800 }}>Abriendo la cámara…</p>}
            {status === 'denied' && <><p style={{ margin: '0 0 8px', fontWeight: 800 }}>La app necesita permiso para usar la cámara.</p><p className="label">Actívalo en Ajustes del celular › Apps › Essentia Ts › Permisos › Cámara.</p></>}
            {status === 'error' && <p style={{ margin: 0, fontWeight: 800 }}>No se pudo abrir la cámara de este celular.</p>}
          </div>
        </div>
      )}

      <div style={{ position: 'absolute', left: 12, right: 12, bottom: 'calc(14px + var(--safe-bottom))', display: 'flex', flexDirection: 'column', gap: 8 }}>
        <AnimatePresence>
          {seen.map((id) => {
            const c = id === 0 ? free : CARD_COMPOUND[id]; if (!c) return null;
            return (
              <motion.button key={id} layout initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }} onClick={() => setInfo(c)}
                className="row" style={{ background: 'rgba(255,255,255,.94)', borderRadius: 16, padding: '10px 14px', textAlign: 'left' }}>
                <span className="display" style={{ fontSize: '1.3rem', fontWeight: 700, minWidth: 70 }}>{c.f}</span>
                <span style={{ flex: 1, fontWeight: 800, fontSize: '.85rem' }}>{c.name}</span>
                <span className="label">¿Para qué sirve? ›</span>
              </motion.button>
            );
          })}
        </AnimatePresence>
        <button onClick={() => setPick(true)} className="row" style={{ background: 'var(--primary)', color: '#fff', borderRadius: 16, padding: '12px 14px', textAlign: 'left' }}>
          <span style={{ flex: 1 }}><b style={{ display: 'block', fontSize: '.88rem' }}>Tarjeta libre: {free?.f}</b><span style={{ fontSize: '.72rem', fontWeight: 700, color: '#DCDBFF' }}>Toca para elegir otro compuesto</span></span>
          <span aria-hidden="true">›</span>
        </button>
      </div>

      <Sheet open={pick} onClose={() => setPick(false)}>
        <h2 className="display" style={{ margin: '0 4px 10px', fontSize: '1.25rem' }}>¿Qué compuesto va en la tarjeta libre?</h2>
        <div className="grid2" style={{ gap: 6 }}>
          {COMPOUNDS.map((c) => (
            <button key={c.key + c.f} onClick={() => { setFreeKey(c.key); setPick(false); }} style={{ textAlign: 'left', padding: '8px 10px', borderRadius: 12, background: c.key === freeKey ? 'var(--primary-soft)' : '#fff' }}>
              <b className="display" style={{ display: 'block' }}>{c.f}</b><span style={{ fontSize: '.7rem', fontWeight: 700, color: 'var(--ink2)' }}>{c.name}</span>
            </button>
          ))}
        </div>
      </Sheet>
      <Sheet open={!!info} onClose={() => setInfo(null)}>
        {info && <>
          <h2 className="display" style={{ margin: '0 4px 2px', fontSize: '1.5rem' }}>{info.f}</h2>
          <p style={{ margin: '0 4px 10px', fontWeight: 800, color: 'var(--ok-ink)' }}>{info.name} · {info.kind === 'ion' ? 'compuesto iónico' : 'compuesto covalente'}</p>
          {info.uses.map((u) => <p key={u} style={{ margin: '4px', fontWeight: 700 }}>• {u}</p>)}
        </>}
      </Sheet>
    </div>
  );
}
