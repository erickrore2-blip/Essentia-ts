import { Capacitor, registerPlugin } from '@capacitor/core';
import markUrl from '../assets/mark-print.png?inline';
import { CARD_COMPOUND, MARKER_SVG } from '../data/arCards';

const Printer = registerPlugin<{ print: (o: { html: string; name: string }) => Promise<void> }>('Printer');

/** Abre el menú de impresión del celular (en Android: impresoras o "Guardar como PDF"). */
export async function printHtml(html: string, name: string) {
  if (Capacitor.isNativePlatform()) return Printer.print({ html, name });
  const f = document.createElement('iframe');
  Object.assign(f.style, { position: 'fixed', right: '0', bottom: '0', width: '0', height: '0', border: '0' });
  document.body.appendChild(f);
  f.contentDocument!.open(); f.contentDocument!.write(html); f.contentDocument!.close();
  await new Promise((r) => setTimeout(r, 300));
  f.contentWindow!.focus(); f.contentWindow!.print();
  setTimeout(() => f.remove(), 2000);
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));

/** Hoja carta con 6 tarjetas (2 × 3) por página, con línea punteada para recortar. */
export function cardsHtml(ids: number[]) {
  const card = (id: number) => {
    const c = CARD_COMPOUND[id];
    const f = c ? c.f : 'Libre', n = c ? c.name : 'Elige el compuesto en la app';
    const size = f.length <= 6 ? 26 : f.length <= 9 ? 20 : 16;
    return `<div class="card"><div class="mk">${MARKER_SVG[id]}</div><div class="tx"><img src="${markUrl}" alt=""><b style="font-size:${size}px">${esc(f)}</b><span>${esc(n)}</span><small>Tarjeta ${id}</small></div></div>`;
  };
  const pages: string[] = [];
  for (let i = 0; i < ids.length; i += 6) pages.push(`<section class="page"><div class="grid">${ids.slice(i, i + 6).map(card).join('')}</div><p class="foot">Essentia-Ts · Realidad aumentada · Imprime al 100 % (tamaño real). Recorta por la línea punteada.</p></section>`);
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Tarjetas Essentia-Ts</title><style>
@page { size: letter; margin: 10mm; }
* { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { margin: 0; font-family: 'Nunito', 'Roboto', 'Helvetica', sans-serif; color: #1A1F4E; }
.page { page-break-after: always; break-after: page; height: 255mm; display: flex; flex-direction: column; justify-content: center; }
.page:last-child { page-break-after: auto; break-after: auto; }
.grid { display: grid; grid-template-columns: 92mm 92mm; grid-auto-rows: 80mm; justify-content: center; }
.card { border: 1px dashed #9AA0B8; display: flex; align-items: center; gap: 4mm; padding: 0 5mm; }
.mk { width: 58mm; height: 58mm; flex-shrink: 0; }
.mk svg { width: 100%; height: 100%; shape-rendering: crispEdges; display: block; }
.tx { flex: 1; text-align: center; display: flex; flex-direction: column; align-items: center; gap: 2mm; }
.tx img { width: 13mm; height: 13mm; }
.tx b { font-weight: 800; line-height: 1.1; }
.tx span { font-size: 9px; color: #33405E; line-height: 1.3; }
.tx small { font-size: 7px; color: #8A90A8; margin-top: 3mm; }
.foot { text-align: center; font-size: 8px; color: #555B7A; margin: 4mm 0 0; }
</style></head><body>${pages.join('')}</body></html>`;
}
