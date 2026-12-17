import markers from './arMarkers.json';
import { COMPOUNDS, type Compound } from './compounds';

/** Tarjeta 0 = libre (muestra el compuesto que elijas en la app). Las demás llevan un compuesto fijo. */
const FIXED = ['H₂O', 'CO₂', 'NH₃', 'CH₄', 'O₂', 'N₂', 'NaCl', 'HCl', 'H₂SO₄', 'C₂H₅OH', 'CH₃COOH', 'C₆H₁₂O₆', 'O₃', 'H₂O₂', 'CaCO₃', 'NaHCO₃', 'C₃H₈', 'CO(NH₂)₂', 'HNO₃', 'SO₂', 'CO', 'NaOH', 'C₂H₂', 'CCl₄'];

export const CARD_COMPOUND: Record<number, Compound> = {};
FIXED.forEach((f, i) => { const c = COMPOUNDS.find((x) => x.f === f); if (c) CARD_COMPOUND[i + 1] = c; });
export const CARD_IDS = [0, ...Object.keys(CARD_COMPOUND).map(Number)];
export const MARKER_SVG: Record<string, string> = Object.fromEntries(Object.entries(markers as Record<string, string>).map(([k, v]) => [k, v.replace('<svg ', '<svg width="100%" height="100%" shape-rendering="crispEdges" ')]));
