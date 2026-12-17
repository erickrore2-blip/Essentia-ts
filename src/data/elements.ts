import raw from './elements.json';

export type CatKey = 'am' | 'at' | 'mt' | 'ln' | 'ac' | 'mp' | 'md' | 'nm' | 'hl' | 'ng';

export interface El {
  z: number; s: string; n: string; m: string; c: CatKey;
  x: number; y: number; p: number; g: number | null; b: string; ph: string;
  mp: number | null; bp: number | null; d: number | null; du: string;
  en: number | null; sh: number[]; cf: string; cs: string; by: string | null; cpk: string | null;
}

export const ELEMENTS = raw as El[];
export const BY_SYMBOL: Record<string, El> = Object.fromEntries(ELEMENTS.map((e) => [e.s, e]));
export const mass = (e: El) => parseFloat(e.m);

export const CATS: Record<CatKey, { name: string; bg: string; fg: string; info: string }> = {
  am: { name: 'Alcalinos', bg: '#FFD6D6', fg: '#B42318', info: 'Metales muy reactivos del grupo 1. Tienen 1 electrón de valencia y lo ceden con facilidad.' },
  at: { name: 'Alcalinotérreos', bg: '#FFE3C2', fg: '#B54708', info: 'Metales del grupo 2. Tienen 2 electrones de valencia.' },
  mt: { name: 'Transición', bg: '#FFF1A8', fg: '#6B5000', info: 'Metales del bloque d: buenos conductores, muchos forman compuestos de colores.' },
  ln: { name: 'Lantánidos', bg: '#E3F5C4', fg: '#3F6B06', info: 'Tierras raras del periodo 6. Se usan en imanes, pantallas y láseres.' },
  ac: { name: 'Actínidos', bg: '#F1E2D3', fg: '#7A3E12', info: 'Elementos del periodo 7, todos radiactivos.' },
  mp: { name: 'Otros metales', bg: '#D3F3E1', fg: '#06713F', info: 'Metales del bloque p, más blandos y con puntos de fusión más bajos.' },
  md: { name: 'Metaloides', bg: '#CDEEF2', fg: '#0B6A88', info: 'Tienen propiedades entre metales y no metales; varios son semiconductores.' },
  nm: { name: 'No metales', bg: '#D9E7FF', fg: '#1849A9', info: 'Malos conductores; forman enlaces covalentes compartiendo electrones.' },
  hl: { name: 'Halógenos', bg: '#E8DCFF', fg: '#5225C9', info: 'Grupo 17: tienen 7 electrones de valencia y les falta 1 para el octeto.' },
  ng: { name: 'Gases nobles', bg: '#FFDCEF', fg: '#B1126A', info: 'Grupo 18: su última capa está llena, por eso casi no reaccionan.' },
};

/** Electrones de valencia para los grupos principales (null en transición). */
export function valence(e: El): number | null {
  if (e.z === 2) return 2;
  if (!e.g) return null;
  if (e.g <= 2) return e.g;
  if (e.g >= 13) return e.g - 10;
  return null;
}

/** Convierte "1s2 2s2 2p4" en "1s² 2s² 2p⁴". */
const SUP: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
export const prettyConfig = (s: string) => (s || '').replace(/([spdf])(\d+)/g, (_, l, n) => l + String(n).split('').map((c: string) => SUP[c]).join(''));
const SUB: Record<string, string> = { '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉' };
export const subscript = (s: string) => s.replace(/\d/g, (c) => SUB[c]);

export const FACTS: Record<number, string> = {
  1: 'Es el elemento más abundante del universo: forma cerca de tres cuartas partes de su masa.',
  2: 'Es tan ligero que escapa de la atmósfera de la Tierra. Se usa en globos porque no se quema.',
  6: 'Forma la base de todos los seres vivos. El diamante y el grafito de tu lápiz son carbono puro.',
  7: 'Forma cerca del 78 % del aire que respiramos.',
  8: 'Forma cerca del 21 % del aire y es el elemento más abundante de la corteza terrestre.',
  10: 'Brilla de color rojo anaranjado dentro de los anuncios luminosos.',
  11: 'Reacciona con fuerza con el agua. Junto con el cloro forma la sal de mesa.',
  13: 'Es el metal más abundante de la corteza terrestre; con él se hacen latas y papel aluminio.',
  14: 'Es la base de los chips de computadoras y celulares.',
  17: 'Se usa para desinfectar el agua de albercas y de la llave.',
  20: 'Forma parte de tus huesos y dientes.',
  26: 'Le da el color rojo a tu sangre, dentro de la hemoglobina.',
  29: 'Es uno de los mejores conductores de electricidad; por eso los cables son de cobre.',
  47: 'Es el metal que mejor conduce la electricidad y el calor.',
  79: 'Casi no reacciona: por eso las joyas de oro no se oxidan.',
  80: 'Es el único metal líquido a temperatura ambiente.',
  92: 'Se usa como combustible en las centrales nucleares.',
};
