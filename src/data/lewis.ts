export interface LAtom { kind: 'atom'; s: string; t?: string; b?: string; l?: string; r?: string; q?: string; color?: string }
export interface LBond { kind: 'bond'; bond: string }
export type LItem = LAtom | LBond;

const A = (s: string, o: Omit<LAtom, 'kind' | 's'> = {}): LAtom => ({ kind: 'atom', s, ...o });
const B = (bond: string): LBond => ({ kind: 'bond', bond });
const P = '··';

export interface Molecule { formula: string; name: string; lewis: LItem[]; expl: string; ionic?: boolean }

/** Clave: símbolos ordenados alfabéticamente + cantidad (ej. H2O1). */
export const MOLECULES: Record<string, Molecule> = {
  H2: { formula: 'H₂', name: 'Hidrógeno', lewis: [A('H'), B('—'), A('H')], expl: 'Cada H aporta 1 e⁻ → comparten 1 par (enlace sencillo). Al H le bastan 2 electrones.' },
  O2: { formula: 'O₂', name: 'Oxígeno', lewis: [A('O', { t: P, b: P }), B('='), A('O', { t: P, b: P })], expl: '6 + 6 = 12 e⁻ = 6 pares: 1 enlace doble y 2 pares libres en cada O.' },
  N2: { formula: 'N₂', name: 'Nitrógeno', lewis: [A('N', { l: ':' }), B('≡'), A('N', { r: ':' })], expl: '5 + 5 = 10 e⁻ = 5 pares: 1 enlace triple y 1 par libre en cada N.' },
  F2: { formula: 'F₂', name: 'Flúor', lewis: [A('F', { t: P, b: P, l: ':' }), B('—'), A('F', { t: P, b: P, r: ':' })], expl: '7 + 7 = 14 e⁻ = 7 pares: 1 enlace y 3 pares libres en cada F.' },
  Cl2: { formula: 'Cl₂', name: 'Cloro', lewis: [A('Cl', { t: P, b: P, l: ':' }), B('—'), A('Cl', { t: P, b: P, r: ':' })], expl: '7 + 7 = 14 e⁻ = 7 pares: 1 enlace y 3 pares libres en cada Cl.' },
  H2O1: { formula: 'H₂O', name: 'Agua', lewis: [A('H'), B('—'), A('O', { t: P, b: P }), B('—'), A('H')], expl: 'O aporta 6 y cada H 1 → 8 e⁻ = 4 pares: 2 enlaces y 2 pares libres en el oxígeno.' },
  H2S1: { formula: 'H₂S', name: 'Sulfuro de hidrógeno', lewis: [A('H'), B('—'), A('S', { t: P, b: P }), B('—'), A('H')], expl: 'Como el agua: S aporta 6 y cada H 1 → 8 e⁻: 2 enlaces y 2 pares libres en el azufre.' },
  H3N1: { formula: 'NH₃', name: 'Amoniaco', lewis: [A('H'), B('—'), A('N', { t: P, b: '|\nH' }), B('—'), A('H')], expl: 'N aporta 5 y cada H 1 → 8 e⁻: 3 enlaces sencillos y 1 par libre en el nitrógeno.' },
  C1H4: { formula: 'CH₄', name: 'Metano', lewis: [A('H'), B('—'), A('C', { t: 'H\n|', b: '|\nH' }), B('—'), A('H')], expl: 'C aporta 4 y cada H 1 → 8 e⁻ = 4 enlaces sencillos, sin pares libres.' },
  C1O2: { formula: 'CO₂', name: 'Dióxido de carbono', lewis: [A('O', { t: P, b: P }), B('='), A('C'), B('='), A('O', { t: P, b: P })], expl: 'C aporta 4 y cada O 6 → 16 e⁻ = 8 pares: 2 enlaces dobles y 4 pares libres.' },
  C1S2: { formula: 'CS₂', name: 'Disulfuro de carbono', lewis: [A('S', { t: P, b: P }), B('='), A('C'), B('='), A('S', { t: P, b: P })], expl: 'Igual que el CO₂: C 4 + 2 × 6 = 16 e⁻: 2 enlaces dobles y 4 pares libres.' },
  C1H1N1: { formula: 'HCN', name: 'Ácido cianhídrico', lewis: [A('H'), B('—'), A('C'), B('≡'), A('N', { r: ':' })], expl: 'H 1 + C 4 + N 5 = 10 e⁻: 1 enlace sencillo, 1 triple y 1 par libre en el N.' },
  Cl1H1: { formula: 'HCl', name: 'Ácido clorhídrico', lewis: [A('H'), B('—'), A('Cl', { t: P, b: P, r: ':' })], expl: 'H aporta 1 y Cl 7 → 8 e⁻: 1 enlace y 3 pares libres en el cloro.' },
  F1H1: { formula: 'HF', name: 'Fluoruro de hidrógeno', lewis: [A('H'), B('—'), A('F', { t: P, b: P, r: ':' })], expl: 'H aporta 1 y F 7 → 8 e⁻: 1 enlace y 3 pares libres en el flúor.' },
  Cl1Na1: { formula: 'NaCl', name: 'Cloruro de sodio (sal)', ionic: true, lewis: [A('Na', { q: '+', color: '#6D28D9' }), B('  '), A('Cl', { t: P, b: P, l: ':', r: ':', q: '−', color: '#15803D' })], expl: 'Enlace iónico: el Na cede su electrón de valencia al Cl. Quedan los iones Na⁺ y Cl⁻.' },
  F1Na1: { formula: 'NaF', name: 'Fluoruro de sodio', ionic: true, lewis: [A('Na', { q: '+', color: '#6D28D9' }), B('  '), A('F', { t: P, b: P, l: ':', r: ':', q: '−', color: '#15803D' })], expl: 'Enlace iónico: el Na cede 1 e⁻ al F; quedan Na⁺ y F⁻, ambos con 8 e⁻ en su última capa.' },
  H1Na1O1: { formula: 'NaOH', name: 'Hidróxido de sodio (sosa)', ionic: true, lewis: [A('Na', { q: '+', color: '#6D28D9' }), B('  '), A('O', { t: P, b: P, l: ':', q: '−', color: '#15803D' }), B('—'), A('H')], expl: 'El Na⁺ se une por enlace iónico al ion OH⁻; dentro del OH⁻ el O y el H comparten un par.' },
  C1O1: { formula: 'CO', name: 'Monóxido de carbono', lewis: [A('C', { l: ':' }), B('≡'), A('O', { r: ':' })], expl: 'C 4 + O 6 = 10 e⁻: enlace triple y 1 par libre en cada átomo. Es un gas muy tóxico.' },
};

export const molKey = (cnt: Record<string, number>) =>
  Object.keys(cnt).filter((k) => cnt[k] > 0).sort().map((k) => k + cnt[k]).join('');

export const VALENCE: Record<string, number> = { H: 1, C: 4, N: 5, O: 6, F: 7, S: 6, Cl: 7, Na: 1 };

export interface Topic { short: string; title: string; text: string; ex: LItem[]; exName: string; task: string; steps: string[] }

export const TOPICS: Topic[] = [
  { short: '1 · Valencia', title: 'Electrones de valencia', text: 'Son los electrones de la última capa. En la estructura de Lewis se dibujan como puntos alrededor del símbolo: uno por lado y luego se emparejan.',
    ex: [A('C', { t: '·', b: '·', l: '·', r: '·' }), B('   '), A('N', { t: P, b: '·', l: '·', r: '·' }), B('   '), A('O', { t: P, b: P, l: '·', r: '·' })], exName: 'Carbono (4) · Nitrógeno (5) · Oxígeno (6)',
    task: 'Dibuja los puntos de Lewis del nitrógeno (N).',
    steps: ['Ubica el N en la tabla: grupo 15.', 'En los grupos 13 a 18, el último dígito del grupo son los e⁻ de valencia: 15 → 5.', 'Pon un punto en cada lado (arriba, abajo, izquierda, derecha): llevas 4.', 'El quinto punto se empareja con uno: queda 1 par y 3 puntos solos.'] },
  { short: '2 · Octeto', title: 'Regla del octeto', text: 'Los átomos se unen para tener 8 electrones en su última capa, como los gases nobles. El hidrógeno es la excepción: le bastan 2 (regla del dueto).',
    ex: [A('Ne', { t: P, b: P, l: ':', r: ':' })], exName: 'El neón ya tiene 8 e⁻: por eso casi no reacciona',
    task: '¿Cuántos electrones le faltan al cloro para completar su octeto?',
    steps: ['El Cl está en el grupo 17: tiene 7 e⁻ de valencia.', 'Para el octeto necesita 8.', '8 − 7 = 1: le falta 1 electrón.', 'Por eso forma 1 enlace (HCl) o gana 1 e⁻ y queda Cl⁻.'] },
  { short: '3 · Sencillo', title: 'Enlace covalente sencillo', text: 'Dos átomos comparten un par de electrones. Se dibuja como una línea (o dos puntos) entre ellos.',
    ex: [A('H'), B('—'), A('Cl', { t: P, b: P, r: ':' })], exName: 'HCl: 1 enlace y 3 pares libres en el cloro',
    task: 'Dibuja la estructura de Lewis del agua (H₂O).',
    steps: ['Suma los e⁻ de valencia: O = 6, H = 1 × 2 → 8 e⁻ (4 pares).', 'El átomo central es el O (el H nunca va al centro).', 'Une cada H al O con un enlace: usas 2 pares.', 'Los 2 pares que sobran van en el O como pares libres: H—O—H con 8 e⁻ alrededor del O.'] },
  { short: '4 · Doble y triple', title: 'Enlaces dobles y triples', text: 'Si al usar enlaces sencillos no alcanza para el octeto, los átomos comparten 2 pares (enlace doble) o 3 pares (enlace triple).',
    ex: [A('N', { l: ':' }), B('≡'), A('N', { r: ':' })], exName: 'N₂: enlace triple y 1 par libre en cada N',
    task: 'Dibuja la estructura de Lewis del CO₂.',
    steps: ['Suma: C = 4, O = 6 × 2 → 16 e⁻ (8 pares).', 'El C va al centro: O—C—O usa 2 pares.', 'Reparte los 6 pares que sobran en los O: el C solo tiene 4 e⁻, no cumple el octeto.', 'Convierte un par libre de cada O en enlace: O=C=O. Ahora los 3 átomos tienen 8 e⁻.'] },
  { short: '5 · Iónico', title: 'Enlace iónico', text: 'Un metal cede electrones a un no metal. Se forman iones con carga opuesta que se atraen. Cada ion se escribe con su carga (+ o −).',
    ex: [A('Na', { q: '+', color: '#6D28D9' }), B('  '), A('Cl', { t: P, b: P, l: ':', r: ':', q: '−', color: '#15803D' })], exName: 'NaCl: Na⁺ y Cl⁻',
    task: 'Explica cómo se forma el fluoruro de sodio (NaF).',
    steps: ['Na (grupo 1) tiene 1 e⁻ de valencia; F (grupo 17) tiene 7.', 'Al Na le conviene perder 1; al F le conviene ganar 1.', 'El Na cede su electrón al F: quedan Na⁺ y F⁻.', 'El F⁻ queda con 8 e⁻ (4 pares) y se escribe así: [Na]⁺ [:F:]⁻.'] },
  { short: '6 · Átomo central', title: 'Moléculas con átomo central', text: 'Para moléculas de 3 o más átomos: el central suele ser el que forma más enlaces (y nunca el H). Los demás se acomodan a su alrededor.',
    ex: [A('H'), B('—'), A('N', { t: P, b: '|\nH' }), B('—'), A('H')], exName: 'NH₃: 3 enlaces y 1 par libre en el N',
    task: 'Dibuja la estructura de Lewis del metano (CH₄).',
    steps: ['Suma: C = 4, H = 1 × 4 → 8 e⁻ (4 pares).', 'El C va al centro porque forma 4 enlaces.', 'Une cada H al C con un enlace sencillo: usas los 4 pares.', 'Revisa: C tiene 8 e⁻ y cada H tiene 2. ¡Listo, sin pares libres!'] },
];
