/**
 * Compuestos que se pueden formar en el laboratorio.
 * Cada estructura se escribe en un SMILES sencillo; de ahí salen el modelo 3D, la estructura de Lewis
 * y la "receta" de átomos (cuántos de cada uno).
 */

export interface Graph { a: string[]; q: number[]; b: [number, number, number][] }
export interface Ion { g: Graph; q: number; n: number; label: string }
export interface Compound {
  key: string; f: string; name: string; uses: string[]; kind: 'cov' | 'ion';
  g?: Graph; ions?: Ion[]; note?: string;
}

const DEF_VAL: Record<string, number> = { H: 1, C: 4, N: 3, O: 2, S: 2, P: 3, F: 1, Cl: 1, Br: 1, I: 1, B: 3 };
export const VALENCE_E: Record<string, number> = { H: 1, C: 4, N: 5, O: 6, S: 6, P: 5, F: 7, Cl: 7, Br: 7, I: 7, Na: 1, K: 1, Mg: 2, Ca: 2, Al: 3, Fe: 2 };

/** SMILES mínimo: átomos, =, #, ramas (), corchetes [NH4+] [O-] [Na+] [O-2]. Hidrógenos implícitos explícitos al final. */
export function smiles(s: string): Graph {
  const a: string[] = [], q: number[] = [], b: [number, number, number][] = [], hFix: (number | null)[] = [];
  const stack: number[] = []; let prev = -1; let order = 1; let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (c === '(') { stack.push(prev); i++; continue; }
    if (c === ')') { prev = stack.pop()!; i++; continue; }
    if (c === '=') { order = 2; i++; continue; }
    if (c === '#') { order = 3; i++; continue; }
    let sym: string, charge = 0, hc: number | null = null;
    if (c === '[') {
      const j = s.indexOf(']', i); const inner = s.slice(i + 1, j); i = j + 1;
      const m = /^([A-Z][a-z]?)(H(\d?))?([+-]+|[+-]\d)?$/.exec(inner)!;
      sym = m[1]; hc = m[2] ? (m[3] ? +m[3] : 1) : 0;
      if (sym === 'H' && !m[2]) hc = 0;
      const cs = m[4] || '';
      charge = /\d/.test(cs) ? (cs[0] === '+' ? 1 : -1) * +cs.slice(1) : cs.split('').reduce((t, x) => t + (x === '+' ? 1 : -1), 0);
    } else {
      const m = /^(Cl|Br|[BCNOSPFIH])/.exec(s.slice(i))!; sym = m[1]; i += sym.length;
    }
    const idx = a.length; a.push(sym); q.push(charge); hFix.push(hc);
    if (prev >= 0) b.push([prev, idx, order]);
    prev = idx; order = 1;
  }
  const n = a.length;
  for (let k = 0; k < n; k++) {
    const used = b.reduce((t, [x, y, o]) => t + (x === k || y === k ? o : 0), 0);
    let h = hFix[k];
    if (h == null) {
      const base = (DEF_VAL[a[k]] ?? 0) + (a[k] === 'N' || a[k] === 'O' ? q[k] : -Math.abs(q[k]));
      h = used <= base ? base - used : 0;
    }
    for (let t = 0; t < h; t++) { const hi = a.length; a.push('H'); q.push(0); b.push([k, hi, 1]); }
  }
  return { a, q, b };
}

export const lonePairs = (g: Graph, k: number) => {
  const used = g.b.reduce((t, [x, y, o]) => t + (x === k || y === k ? o : 0), 0);
  return Math.max(0, Math.round(((VALENCE_E[g.a[k]] ?? 0) - g.q[k] - used) / 2));
};

const countAtoms = (g: Graph, mult = 1, into: Record<string, number> = {}) => { g.a.forEach((s) => { into[s] = (into[s] || 0) + mult; }); return into; };
export const keyOf = (cnt: Record<string, number>) => Object.keys(cnt).filter((k) => cnt[k] > 0).sort().map((k) => k + cnt[k]).join('');

const COV: [string, string, string, string[], string?][] = [
  ['[H][H]', 'H₂', 'Hidrógeno', ['Combustible de cohetes', 'Fabricar amoniaco', 'Autos de celdas de combustible']],
  ['O=O', 'O₂', 'Oxígeno', ['Lo respiramos', 'Tanques de hospital', 'Soplete para soldar']],
  ['N#N', 'N₂', 'Nitrógeno', ['78 % del aire', 'Empacar papitas para que no se echen a perder', 'Congelar en nitrógeno líquido']],
  ['FF', 'F₂', 'Flúor', ['Fabricar teflón', 'Combustible nuclear', 'Es muy reactivo y venenoso']],
  ['ClCl', 'Cl₂', 'Cloro', ['Potabilizar el agua', 'Fabricar PVC', 'Blanqueadores']],
  ['BrBr', 'Br₂', 'Bromo', ['Es uno de los dos elementos líquidos', 'Desinfectar albercas', 'Retardantes de fuego']],
  ['II', 'I₂', 'Yodo', ['Desinfectar heridas', 'Sal yodada', 'Tinturas']],
  ['O=[O+][O-]', 'O₃', 'Ozono', ['Capa de ozono: nos protege del sol', 'Purificar agua', 'Eliminar olores']],
  ['O', 'H₂O', 'Agua', ['Indispensable para la vida', 'Solvente universal', 'Cubre el 71 % de la Tierra']],
  ['OO', 'H₂O₂', 'Peróxido de hidrógeno', ['Agua oxigenada para limpiar heridas', 'Aclarar el cabello', 'Blanquear papel']],
  ['S', 'H₂S', 'Sulfuro de hidrógeno', ['Huele a huevo podrido', 'Sale de volcanes y aguas termales', 'Es tóxico']],
  ['N', 'NH₃', 'Amoniaco', ['Fertilizantes', 'Limpiadores de vidrios', 'Refrigeración industrial']],
  ['C', 'CH₄', 'Metano', ['Gas natural de estufas', 'Sale de la basura y del ganado', 'Biogás']],
  ['CC', 'C₂H₆', 'Etano', ['Parte del gas natural', 'Fabricar plásticos']],
  ['CCC', 'C₃H₈', 'Propano', ['Gas LP de cilindros', 'Estufas y calentadores', 'Montacargas']],
  ['CCCC', 'C₄H₁₀', 'Butano', ['Encendedores', 'Gas LP (mezcla con propano)', 'Estufas de campamento']],
  ['C=C', 'C₂H₄', 'Etileno', ['Madurar frutas', 'Fabricar bolsas de plástico (polietileno)']],
  ['C#C', 'C₂H₂', 'Acetileno', ['Soldadura con soplete', 'Corte de metales']],
  ['CO', 'CH₃OH', 'Metanol', ['Anticongelante', 'Combustible de carreras', 'Es tóxico: no se bebe']],
  ['CCO', 'C₂H₅OH', 'Etanol (alcohol)', ['Alcohol para desinfectar', 'Bebidas alcohólicas', 'Combustible mezclado con gasolina']],
  ['C=O', 'CH₂O', 'Formaldehído', ['Conservar muestras biológicas (formol)', 'Pegamentos de madera']],
  ['C(=O)O', 'HCOOH', 'Ácido fórmico', ['Está en la picadura de las hormigas', 'Curtir pieles']],
  ['CC(=O)O', 'CH₃COOH', 'Ácido acético', ['Vinagre de cocina', 'Conservar alimentos', 'Limpieza de sarro']],
  ['CC(=O)C', 'C₃H₆O', 'Acetona', ['Quitaesmalte', 'Limpiar pegamento', 'Solvente de pinturas']],
  ['OC(=O)O', 'H₂CO₃', 'Ácido carbónico', ['Burbujas de los refrescos', 'Regula el pH de tu sangre']],
  ['O=C=O', 'CO₂', 'Dióxido de carbono', ['Burbujas de refrescos', 'Las plantas lo usan en la fotosíntesis', 'Extintores']],
  ['[C-]#[O+]', 'CO', 'Monóxido de carbono', ['Gas muy tóxico, sin olor', 'Sale de anafres y escapes de autos', 'Fabricar metanol']],
  ['C#N', 'HCN', 'Ácido cianhídrico', ['Veneno muy potente', 'Fabricar plásticos y nailon']],
  ['S=C=S', 'CS₂', 'Disulfuro de carbono', ['Fabricar rayón y celofán', 'Solvente industrial']],
  ['NC(=O)N', 'CO(NH₂)₂', 'Urea', ['Fertilizante más usado', 'Cremas humectantes', 'Está en la orina']],
  ['O=CC(O)C(O)C(O)C(O)CO', 'C₆H₁₂O₆', 'Glucosa', ['Energía de tus células', 'La producen las plantas en la fotosíntesis', 'Sueros intravenosos'], 'Se muestra en su forma abierta (en agua casi siempre forma un anillo).'],
  ['F', 'HF', 'Fluoruro de hidrógeno', ['Grabar vidrio', 'Fabricar teflón', 'Muy corrosivo']],
  ['Cl', 'HCl', 'Ácido clorhídrico', ['Ácido del jugo gástrico', 'Ácido muriático para limpiar', 'Tratar metales']],
  ['Br', 'HBr', 'Bromuro de hidrógeno', ['Fabricar medicamentos', 'Química industrial']],
  ['I', 'HI', 'Yoduro de hidrógeno', ['Química de laboratorio', 'Fabricar medicamentos']],
  ['OCl', 'HClO', 'Ácido hipocloroso', ['Desinfecta el agua clorada', 'Lo producen tus glóbulos blancos contra bacterias']],
  ['[N-]=[N+]=O', 'N₂O', 'Óxido nitroso', ['Gas hilarante (anestesia del dentista)', 'Crema batida en aerosol']],
  ['O=S=O', 'SO₂', 'Dióxido de azufre', ['Conservador de vinos y frutas secas', 'Sale de volcanes', 'Causa lluvia ácida']],
  ['O=S(=O)=O', 'SO₃', 'Trióxido de azufre', ['Fabricar ácido sulfúrico', 'Causa lluvia ácida']],
  ['OS(=O)(=O)O', 'H₂SO₄', 'Ácido sulfúrico', ['Baterías de auto', 'Fertilizantes', 'El químico más producido del mundo']],
  ['O[N+](=O)[O-]', 'HNO₃', 'Ácido nítrico', ['Fertilizantes', 'Explosivos', 'Grabar metales']],
  ['OP(=O)(O)O', 'H₃PO₄', 'Ácido fosfórico', ['Refrescos de cola', 'Quitar óxido', 'Fertilizantes']],
  ['P', 'PH₃', 'Fosfina', ['Fumigar granos almacenados', 'Fabricar chips', 'Es muy tóxica']],
  ['ClP(Cl)Cl', 'PCl₃', 'Tricloruro de fósforo', ['Fabricar herbicidas', 'Química industrial']],
  ['ClC(Cl)(Cl)Cl', 'CCl₄', 'Tetracloruro de carbono', ['Antes en extintores (hoy prohibido)', 'Solvente de laboratorio']],
  ['ClC(Cl)Cl', 'CHCl₃', 'Cloroformo', ['Antes se usaba como anestesia', 'Solvente de laboratorio']],
  ['CCl', 'CH₃Cl', 'Clorometano', ['Fabricar siliconas', 'Antes en refrigeradores']],
];

const OH = '[OH-]', CO3 = '[O-]C(=O)[O-]', HCO3 = 'OC(=O)[O-]', SO4 = '[O-]S(=O)(=O)[O-]', NO3 = '[O-][N+](=O)[O-]', PO4 = '[O-]P(=O)([O-])[O-]', ClO = '[O-]Cl', ClO3 = '[O-]Cl(=O)=O', NH4 = '[NH4+]';
const ION: [string, string, [string, number, string][], string[]][] = [
  ['NaCl', 'Cloruro de sodio (sal)', [['[Na+]', 1, 'Na⁺'], ['[Cl-]', 1, 'Cl⁻']], ['Sal de mesa', 'Conservar alimentos', 'Suero oral']],
  ['NaF', 'Fluoruro de sodio', [['[Na+]', 1, 'Na⁺'], ['[F-]', 1, 'F⁻']], ['Pasta de dientes', 'Agua fluorada']],
  ['NaBr', 'Bromuro de sodio', [['[Na+]', 1, 'Na⁺'], ['[Br-]', 1, 'Br⁻']], ['Desinfectar jacuzzis', 'Antes como sedante']],
  ['NaI', 'Yoduro de sodio', [['[Na+]', 1, 'Na⁺'], ['[I-]', 1, 'I⁻']], ['Sal yodada', 'Tratamiento de la tiroides']],
  ['KCl', 'Cloruro de potasio', [['[K+]', 1, 'K⁺'], ['[Cl-]', 1, 'Cl⁻']], ['Sustituto de sal', 'Fertilizantes', 'Suero médico']],
  ['KBr', 'Bromuro de potasio', [['[K+]', 1, 'K⁺'], ['[Br-]', 1, 'Br⁻']], ['Medicina veterinaria', 'Antes en fotografía']],
  ['KI', 'Yoduro de potasio', [['[K+]', 1, 'K⁺'], ['[I-]', 1, 'I⁻']], ['Sal yodada', 'Protege la tiroides en emergencias nucleares']],
  ['Na₂O', 'Óxido de sodio', [['[Na+]', 2, 'Na⁺'], ['[O-2]', 1, 'O²⁻']], ['Fabricar vidrio y cerámica']],
  ['K₂O', 'Óxido de potasio', [['[K+]', 2, 'K⁺'], ['[O-2]', 1, 'O²⁻']], ['Fertilizantes (se mide como potasa)']],
  ['MgO', 'Óxido de magnesio', [['[Mg+2]', 1, 'Mg²⁺'], ['[O-2]', 1, 'O²⁻']], ['Antiácido', 'Ladrillos de hornos', 'Suplemento de magnesio']],
  ['CaO', 'Óxido de calcio (cal viva)', [['[Ca+2]', 1, 'Ca²⁺'], ['[O-2]', 1, 'O²⁻']], ['Cal para construcción', 'Nixtamal de las tortillas', 'Tratar agua']],
  ['Al₂O₃', 'Óxido de aluminio', [['[Al+3]', 2, 'Al³⁺'], ['[O-2]', 3, 'O²⁻']], ['Lijas y abrasivos', 'Rubíes y zafiros', 'Protege al aluminio de oxidarse']],
  ['FeO', 'Óxido de hierro (II)', [['[Fe+2]', 1, 'Fe²⁺'], ['[O-2]', 1, 'O²⁻']], ['Pigmento negro', 'Mineral de hierro']],
  ['Fe₂O₃', 'Óxido de hierro (III)', [['[Fe+3]', 2, 'Fe³⁺'], ['[O-2]', 3, 'O²⁻']], ['Es la herrumbre u óxido', 'Pigmento rojo de ladrillos', 'Mineral para hacer acero']],
  ['Na₂S', 'Sulfuro de sodio', [['[Na+]', 2, 'Na⁺'], ['[S-2]', 1, 'S²⁻']], ['Quitar el pelo de las pieles en curtidurías', 'Fabricar papel']],
  ['FeS', 'Sulfuro de hierro (II)', [['[Fe+2]', 1, 'Fe²⁺'], ['[S-2]', 1, 'S²⁻']], ['Mineral de hierro', 'Laboratorio: produce H₂S']],
  ['MgCl₂', 'Cloruro de magnesio', [['[Mg+2]', 1, 'Mg²⁺'], ['[Cl-]', 2, 'Cl⁻']], ['Suplemento de magnesio', 'Derretir hielo en carreteras', 'Hacer tofu']],
  ['CaCl₂', 'Cloruro de calcio', [['[Ca+2]', 1, 'Ca²⁺'], ['[Cl-]', 2, 'Cl⁻']], ['Absorber humedad', 'Derretir hielo', 'Endurecer quesos']],
  ['CaF₂', 'Fluoruro de calcio', [['[Ca+2]', 1, 'Ca²⁺'], ['[F-]', 2, 'F⁻']], ['Mineral fluorita', 'Lentes de cámaras', 'Fabricar ácido fluorhídrico']],
  ['AlCl₃', 'Cloruro de aluminio', [['[Al+3]', 1, 'Al³⁺'], ['[Cl-]', 3, 'Cl⁻']], ['Desodorantes antitranspirantes', 'Química industrial']],
  ['FeCl₃', 'Cloruro de hierro (III)', [['[Fe+3]', 1, 'Fe³⁺'], ['[Cl-]', 3, 'Cl⁻']], ['Limpiar aguas residuales', 'Hacer circuitos impresos']],
  ['MgBr₂', 'Bromuro de magnesio', [['[Mg+2]', 1, 'Mg²⁺'], ['[Br-]', 2, 'Br⁻']], ['Química de laboratorio']],
  ['NaOH', 'Hidróxido de sodio (sosa cáustica)', [['[Na+]', 1, 'Na⁺'], [OH, 1, 'OH⁻']], ['Hacer jabón', 'Destapacaños', 'Es muy corrosivo']],
  ['KOH', 'Hidróxido de potasio', [['[K+]', 1, 'K⁺'], [OH, 1, 'OH⁻']], ['Jabones líquidos', 'Pilas alcalinas']],
  ['Ca(OH)₂', 'Hidróxido de calcio (cal apagada)', [['[Ca+2]', 1, 'Ca²⁺'], [OH, 2, 'OH⁻']], ['Nixtamalización del maíz', 'Encalar paredes', 'Tratar agua']],
  ['Mg(OH)₂', 'Hidróxido de magnesio', [['[Mg+2]', 1, 'Mg²⁺'], [OH, 2, 'OH⁻']], ['Leche de magnesia (antiácido)', 'Retardante de fuego']],
  ['Al(OH)₃', 'Hidróxido de aluminio', [['[Al+3]', 1, 'Al³⁺'], [OH, 3, 'OH⁻']], ['Antiácidos', 'Purificar agua', 'Retardante de fuego']],
  ['Fe(OH)₃', 'Hidróxido de hierro (III)', [['[Fe+3]', 1, 'Fe³⁺'], [OH, 3, 'OH⁻']], ['Pigmento café', 'Purificar agua']],
  ['CaCO₃', 'Carbonato de calcio', [['[Ca+2]', 1, 'Ca²⁺'], [CO3, 1, 'CO₃²⁻']], ['Gis, mármol y cascarón de huevo', 'Antiácidos', 'Cemento']],
  ['Na₂CO₃', 'Carbonato de sodio', [['[Na+]', 2, 'Na⁺'], [CO3, 1, 'CO₃²⁻']], ['Fabricar vidrio', 'Detergentes', 'Ablandar agua']],
  ['MgCO₃', 'Carbonato de magnesio', [['[Mg+2]', 1, 'Mg²⁺'], [CO3, 1, 'CO₃²⁻']], ['Magnesia de los gimnastas', 'Antiácido']],
  ['K₂CO₃', 'Carbonato de potasio', [['[K+]', 2, 'K⁺'], [CO3, 1, 'CO₃²⁻']], ['Jabones', 'Vidrio', 'Antes se sacaba de la ceniza (potasa)']],
  ['NaHCO₃', 'Bicarbonato de sodio', [['[Na+]', 1, 'Na⁺'], [HCO3, 1, 'HCO₃⁻']], ['Hornear pan y pasteles', 'Antiácido', 'Limpieza del hogar']],
  ['CaSO₄', 'Sulfato de calcio (yeso)', [['[Ca+2]', 1, 'Ca²⁺'], [SO4, 1, 'SO₄²⁻']], ['Yeso para construcción', 'Férulas para fracturas', 'Gis de pizarrón']],
  ['MgSO₄', 'Sulfato de magnesio', [['[Mg+2]', 1, 'Mg²⁺'], [SO4, 1, 'SO₄²⁻']], ['Sal de Epsom para baños', 'Fertilizante', 'Laxante']],
  ['Na₂SO₄', 'Sulfato de sodio', [['[Na+]', 2, 'Na⁺'], [SO4, 1, 'SO₄²⁻']], ['Detergentes en polvo', 'Fabricar papel y vidrio']],
  ['FeSO₄', 'Sulfato de hierro (II)', [['[Fe+2]', 1, 'Fe²⁺'], [SO4, 1, 'SO₄²⁻']], ['Suplemento contra la anemia', 'Fertilizante para plantas']],
  ['Al₂(SO₄)₃', 'Sulfato de aluminio', [['[Al+3]', 2, 'Al³⁺'], [SO4, 3, 'SO₄²⁻']], ['Purificar agua potable', 'Fabricar papel']],
  ['KNO₃', 'Nitrato de potasio (salitre)', [['[K+]', 1, 'K⁺'], [NO3, 1, 'NO₃⁻']], ['Pólvora y fuegos artificiales', 'Fertilizante', 'Curar carnes']],
  ['NaNO₃', 'Nitrato de sodio', [['[Na+]', 1, 'Na⁺'], [NO3, 1, 'NO₃⁻']], ['Fertilizante', 'Conservar embutidos']],
  ['Ca(NO₃)₂', 'Nitrato de calcio', [['[Ca+2]', 1, 'Ca²⁺'], [NO3, 2, 'NO₃⁻']], ['Fertilizante para tomate y hortalizas']],
  ['Ca₃(PO₄)₂', 'Fosfato de calcio', [['[Ca+2]', 3, 'Ca²⁺'], [PO4, 2, 'PO₄³⁻']], ['Forma tus huesos y dientes', 'Fertilizante', 'Suplemento de calcio']],
  ['Na₃PO₄', 'Fosfato de sodio', [['[Na+]', 3, 'Na⁺'], [PO4, 1, 'PO₄³⁻']], ['Limpiadores fuertes', 'Aditivo de alimentos']],
  ['NaClO', 'Hipoclorito de sodio', [['[Na+]', 1, 'Na⁺'], [ClO, 1, 'ClO⁻']], ['Cloro para blanquear ropa', 'Desinfectar frutas y verduras', 'Potabilizar agua']],
  ['KClO₃', 'Clorato de potasio', [['[K+]', 1, 'K⁺'], [ClO3, 1, 'ClO₃⁻']], ['Cabeza de los cerillos', 'Fuegos artificiales']],
  ['NH₄Cl', 'Cloruro de amonio', [[NH4, 1, 'NH₄⁺'], ['[Cl-]', 1, 'Cl⁻']], ['Pilas secas', 'Jarabes para la tos', 'Soldadura']],
  ['NH₄NO₃', 'Nitrato de amonio', [[NH4, 1, 'NH₄⁺'], [NO3, 1, 'NO₃⁻']], ['Fertilizante', 'Compresas frías instantáneas', 'Explosivos de minería']],
  ['(NH₄)₂SO₄', 'Sulfato de amonio', [[NH4, 2, 'NH₄⁺'], [SO4, 1, 'SO₄²⁻']], ['Fertilizante', 'Tratar agua']],
];

export const COMPOUNDS: Compound[] = [];
for (const [sm, f, name, uses, note] of COV) {
  const g = smiles(sm); COMPOUNDS.push({ key: keyOf(countAtoms(g)), f, name, uses, kind: 'cov', g, note });
}
for (const [f, name, ions, uses] of ION) {
  const list: Ion[] = ions.map(([sm, n, label]) => { const g = smiles(sm); return { g, n, label, q: g.q.reduce((t, x) => t + x, 0) }; });
  const cnt: Record<string, number> = {}; list.forEach((x) => countAtoms(x.g, x.n, cnt));
  COMPOUNDS.push({ key: keyOf(cnt), f, name, uses, kind: 'ion', ions: list });
}
export const BY_KEY: Record<string, Compound> = {};
for (const c of COMPOUNDS) if (!BY_KEY[c.key]) BY_KEY[c.key] = c;

/** Pista para combinaciones que no están en la lista. */
const ION_Q: Record<string, number> = { Na: 1, K: 1, Mg: 2, Ca: 2, Al: 3, Fe: 3, F: -1, Cl: -1, Br: -1, I: -1, O: -2, S: -2, N: -3, P: -3 };
const METALS = ['Na', 'K', 'Mg', 'Ca', 'Al', 'Fe'];
export function hint(cnt: Record<string, number>): string {
  const syms = Object.keys(cnt).filter((k) => cnt[k] > 0);
  const total = syms.reduce((t, k) => t + cnt[k], 0);
  if (total === 0) return 'Agrega átomos para empezar.';
  if (total === 1) { const s = syms[0]; return METALS.includes(s) ? `Un átomo de ${s} solo es un metal; júntalo con un no metal (Cl, O, S…).` : `Un átomo solo: agrega otro para formar un enlace.`; }
  const metals = syms.filter((s) => METALS.includes(s));
  if (metals.length && metals.length === syms.length) return 'Solo hay metales: eso forma una aleación, no un compuesto. Agrega un no metal.';
  if (metals.length) {
    const sum = syms.reduce((t, s) => t + (ION_Q[s] ?? 0) * cnt[s], 0);
    if (sum === 0) return 'Las cargas de los iones se equilibran: podría ser un compuesto iónico, pero no está en la lista de la app.';
    const n = Math.abs(sum); const cargas = n === 1 ? 'carga' : 'cargas';
    return sum > 0 ? `Sobra${n === 1 ? '' : 'n'} ${n} ${cargas} positiva${n === 1 ? '' : 's'}: agrega no metales (por ejemplo, ${n} Cl).` : `Sobra${n === 1 ? '' : 'n'} ${n} ${cargas} negativa${n === 1 ? '' : 's'}: agrega metales o quita no metales.`;
  }
  const need = syms.reduce((t, s) => t + (s === 'H' ? 1 : (8 - (VALENCE_E[s] ?? 4))) * cnt[s], 0);
  if (need % 2) return 'Queda un electrón sin pareja: agrega o quita un H o un halógeno (F, Cl, Br, I).';
  if (need / 2 < total - 1) return 'No alcanzan los enlaces para unir todos los átomos: quita algún H o halógeno.';
  return 'Los electrones podrían acomodarse, pero esa molécula no está en la lista de la app. ¡Prueba otra combinación!';
}
