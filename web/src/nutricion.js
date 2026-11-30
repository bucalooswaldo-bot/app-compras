// Calorías y nutrientes de una receta a partir de sus ingredientes.
// La tabla (web/nutricion.json) sale de nutricion/construir.py: valores por 100 g de cada alimento,
// gramos por unidad, gramos por ml y parte que se come. Todo es aproximado: sirve para orientarse.

import { normalizar, redondear } from './logica.js';

export const NUTRIENTES = ['kcal', 'prot', 'hc', 'azu', 'gra', 'sat', 'fib', 'sal'];

// Referencia de un adulto medio (2.000 kcal), la de las etiquetas en Europa. La fibra, la recomendada (25 g).
export const REFERENCIA = { kcal: 2000, prot: 50, hc: 260, azu: 90, gra: 70, sat: 20, fib: 25, sal: 6 };

const VACIAS = new Set(['de', 'del', 'la', 'las', 'el', 'los', 'en', 'con', 'y', 'e', 'al', 'a', 'para', 'o', 'u',
  'un', 'una', 'unos', 'unas', 'sin', 'que', 'por']);
const singular = (w) => (w.length > 4 && /[^aeiou]es$/.test(w) ? w.slice(0, -2) : w.length > 3 && w.endsWith('s') ? w.slice(0, -1) : w);
const palabras = (t) => normalizar(t).replace(/[½¼¾⅓⅔]/g, ' ').split(/[^a-zñ0-9]+/)
  .filter((w) => w && !VACIAS.has(w) && !/^\d/.test(w)).map(singular);

/** Prepara la tabla para buscar rápido. `json` es el contenido de web/nutricion.json. */
export function prepararTabla(json) {
  const exactos = new Map();
  const lista = [];
  const poner = (nombre, k) => {
    const ws = palabras(nombre);
    const clave = ws.join(' ');
    if (!clave || exactos.has(clave)) return;
    exactos.set(clave, k);
    lista.push({ ws, k });
  };
  for (const k of Object.keys(json.alimentos)) poner(k, k);
  for (const [a, k] of Object.entries(json.alias)) poner(a, k);
  return { alimentos: json.alimentos, exactos, lista };
}

// Medidas de casa (cuchara sopera 15, de postre 5, taza 240...), en gramos o ml.
const MEDIDAS = [
  [/^(cdas?|cucharadas?|soperas?)$/, 15], [/^(cdtas?|cditas?|cucharaditas?)$/, 5],
  [/^pizcas?$/, 0.5], [/^(tazas?)$/, 240], [/^vasos?$/, 200], [/^(chorritos?|chorros?)$/, 10],
  [/^(punados?|puñados?)$/, 25], [/^(lonchas?|lonchitas?)$/, 20], [/^(rebanadas?)$/, 30],
  [/^chupitos?$/, 40], [/^(bandejas?)$/, 250], [/^(latas?)$/, 80], [/^(hojas?|hojitas?)$/, 0.2],
  [/^(ramitas?|ramas?)$/, 2], [/^gotas$/, 1],
];
const GRAMOS = { g: 1, gr: 1, grs: 1, gramo: 1, gramos: 1, kg: 1000, kilo: 1000, kilos: 1000 };
const MILILITROS = { ml: 1, cl: 10, l: 1000, litro: 1000, litros: 1000 };
const FRACCION = { '½': 0.5, '¼': 0.25, '¾': 0.75, '⅓': 1 / 3, '⅔': 2 / 3 };

/** Un número al principio de un texto ("1/2", "1,5", "½", "1½", "una"). */
function leerNumero(t) {
  const m = t.match(/^\s*(\d+(?:[.,]\d+)?)?\s*([½¼¾⅓⅔])?(?:\s*\/\s*(\d+))?/);
  if (m && (m[1] || m[2])) {
    let n = m[1] ? Number(m[1].replace(',', '.')) : 0;
    if (m[3] && m[1]) n = n / Number(m[3]);
    if (m[2]) n += FRACCION[m[2]];
    return { n, resto: t.slice(m[0].length).trim() };
  }
  const p = t.match(/^\s*(un|una|uno|medio|media|dos|tres|cuatro)\b\s*/i);
  if (p) return { n: { un: 1, una: 1, uno: 1, medio: 0.5, media: 0.5, dos: 2, tres: 3, cuatro: 4 }[p[1].toLowerCase()], resto: t.slice(p[0].length) };
  return null;
}

/**
 * Lee una cantidad escrita ("200 g", "2 cda", "1 pizca", "2 ud, medianas", "½ cucharadita de comino").
 * Devuelve { g } (gramos o ml, que luego se pasan a gramos), { ud } (piezas) o null.
 */
export function leerCantidad(texto) {
  if (!texto) return null;
  const num = leerNumero(String(texto));
  const resto = num ? num.resto : String(texto).trim();
  const n = num ? num.n : 1;
  const u = normalizar(resto).split(/[^a-zñ]+/).filter(Boolean)[0] ?? '';
  if (u in GRAMOS) return { g: n * GRAMOS[u] };
  if (u in MILILITROS) return { ml: n * MILILITROS[u] };
  if (/^(ud|uds|unidad|unidades|diente|dientes|pieza|piezas)$/.test(u)) return { ud: n };
  for (const [re, g] of MEDIDAS) if (re.test(u)) return { g: n * g, medida: true };
  return num ? { ud: n, sinUnidad: true } : null;
}

/** El alimento de la tabla que corresponde a un nombre de ingrediente, o null. */
export function buscarAlimento(tabla, nombre) {
  const ws = palabras(nombre);
  if (!ws.length) return null;
  const exacto = tabla.exactos.get(ws.join(' '));
  if (exacto) return exacto;
  // El que más palabras comparte (todas las suyas tienen que estar); a igualdad, el que empieza igual.
  let mejor = null;
  for (const c of tabla.lista) {
    if (!c.ws.every((w) => ws.includes(w))) continue;
    const puntos = c.ws.length * 10 + (c.ws[0] === ws[0] ? 5 : 0) - c.ws.reduce((t, w) => t + ws.indexOf(w), 0) * 0.1;
    if (!mejor || puntos > mejor.puntos) mejor = { k: c.k, puntos };
  }
  return mejor?.k ?? null;
}

// Lo que se pone "al gusto" y apenas cuenta (la sal sí, pero no se sabe cuánta: se avisa aparte).
const AL_GUSTO = /^(ajo$|limon$|pimienta|oregano|comino|canela|nuez moscada|laurel|perejil|cilantro|albahaca|tomillo|romero|eneldo|hierbabuena|salvia|clavo|curry|curcuma|chile|ajo en polvo|cebolla en polvo|jengibre molido|pimenton|azafran|agua|cebollino|edulcorante|esencia de vainilla|vinagre|zumo de limon|ralladura|agua de azahar|hueso|carcasa|espinas)/;

/**
 * Gramos de un ingrediente tal como está en la receta.
 * ing: { nombre, cantidad, unidad ('g'|'ml'|'ud'), nota }. fila: la del alimento en la tabla.
 * Devuelve { g } o { falta: 'cantidad' | 'peso' }.
 */
export function gramosDe(ing, fila) {
  const [, , , , , , , , gUd, gMl, aprovechable] = fila;
  const pasar = (c) => {
    if (c.g != null) return { g: c.g * (c.medida ? 1 : aprovechable) };
    if (c.ml != null) return { g: c.ml * gMl };
    if (c.ud != null) {
      if (gUd != null) return { g: c.ud * gUd };
      // "150 ud" en algo que se pesa o se mide: casi siempre son gramos o ml mal apuntados
      if (c.ud >= 20 && ing.unidad === 'ml') return { g: c.ud * gMl };
      if (c.ud >= 20 && ing.unidad === 'g') return { g: c.ud * aprovechable };
      return { falta: 'peso' };
    }
    return null;
  };
  const cant = ing.cantidad == null ? null : Number(ing.cantidad);
  if (cant != null && !Number.isNaN(cant)) {
    if (ing.unidad === 'g') return { g: cant * aprovechable };
    if (ing.unidad === 'ml') return { g: cant * gMl };
    // "600 ud" de cebolla: son gramos apuntados como unidades
    if (gUd != null && !(cant >= 20 && gUd >= 20)) return { g: cant * gUd };
    if (gUd != null) return { g: cant * aprovechable };
    // Contado en unidades pero el alimento se pesa: a ver si la nota dice el peso ("1 lata de 400 g")
    const deNota = leerCantidad(ing.nota?.match(/\d+(?:[.,]\d+)?\s*(g|gr|kg|ml|l)\b/i)?.[0]);
    if (deNota) return pasar(deNota);
    return { falta: 'peso' };
  }
  // Sin cantidad: la nota ("2 cda", "200 g", "2 ud, medianas") o el propio nombre ("½ cebolla", "½ cucharadita de comino")
  for (const t of [ing.nota, ing.nombre]) {
    const c = leerCantidad(t?.split(',')[0]);
    if (!c || (c.sinUnidad && t === ing.nombre && !/^\s*[\d½¼¾⅓⅔]/.test(t))) continue;
    // Un número sin unidad en la nota ("6"): piezas si son pocas y el alimento se cuenta; si no, la unidad del artículo
    if (c.sinUnidad && t === ing.nota && !(gUd != null && c.ud < 20)) {
      const r = ing.unidad === 'ml' ? pasar({ ml: c.ud }) : ing.unidad === 'g' ? pasar({ g: c.ud }) : null;
      if (r) return r;
    }
    const r = pasar(c);
    if (r) return r;
  }
  return { falta: 'cantidad' };
}

/**
 * Suma los nutrientes de los ingredientes de una receta (para las raciones con que está escrita, `raciones`).
 * Devuelve { total: {kcal,...}, contados, sinCantidad: [nombres], noSe: [nombres], salAlGusto: bool,
 *   ajustes: ['freír' (aceite de freír contado en parte), 'sal' (sal del agua contada en parte),
 *   'costra' (costra de sal, no contada), 'aceite' (aceite sin cantidad: 10 ml por ración)] }.
 */
export function nutrientesReceta(tabla, ingredientes, raciones = null) {
  const total = Object.fromEntries(NUTRIENTES.map((n) => [n, 0]));
  const contados = [], sinCantidad = [], noSe = [];
  let salAlGusto = false;
  const ajustes = new Set();
  for (const ing of ingredientes) {
    const k = buscarAlimento(tabla, ing.nombre);
    const nombre = ing.nombre;
    if (!k) { noSe.push(nombre); continue; }
    const fila = tabla.alimentos[k];
    const r = { ...gramosDe(ing, fila) };
    if (r.falta === 'cantidad' && /^aceite/.test(k) && raciones) {
      // Aceite sin cantidad ("un chorrito"): se cuenta una cucharada pequeña (10 ml) por ración.
      delete r.falta;
      r.g = 10 * raciones * fila[9];
      r.supuesto = true;
      ajustes.add('aceite');
    }
    if (r.falta) {
      if (/^sal( gruesa)?$/.test(k)) { salAlGusto = true; continue; }
      if (AL_GUSTO.test(k) || fila.slice(0, 8).every((v) => !v)) continue;
      (r.falta === 'peso' ? noSe : sinCantidad).push(nombre);
      continue;
    }
    let g = r.g;
    let nota = r.supuesto ? 'supuesto' : null;
    // Aceite para freír: se queda en la sartén; se cuenta lo que suele absorber la comida (1 de cada 8 partes).
    if (/^aceite/.test(k) && g >= 180) { g *= 0.125; nota = 'freír'; ajustes.add('freír'); }
    // Mucha sal: es para el agua de cocer, una salmuera o una costra; se cuenta una décima parte.
    if (/^sal( gruesa)?$/.test(k) && g >= 300) { ajustes.add('costra'); continue; } // costra de sal: no se come
    if (/^sal( gruesa)?$/.test(k) && g >= 30) { g *= 0.1; nota = 'agua'; ajustes.add('sal'); }
    const aporte = {};
    NUTRIENTES.forEach((n, i) => { aporte[n] = (fila[i] * g) / 100; total[n] += aporte[n]; });
    contados.push({ nombre, alimento: k, g: redondear(g, 1), kcal: Math.round(aporte.kcal), nota });
  }
  return { total, contados, sinCantidad, noSe, salAlGusto, ajustes: [...ajustes] };
}

/** Los nutrientes de `total` repartidos: por ración y para `raciones` raciones. */
export function repartir(total, racionesReceta, raciones) {
  const r = racionesReceta || 1;
  const porRacion = {}, paraTodas = {};
  for (const n of NUTRIENTES) { porRacion[n] = total[n] / r; paraTodas[n] = (total[n] * raciones) / r; }
  return { porRacion, paraTodas };
}

/** Ingredientes de una receta de la casa con el nombre del artículo, para nutrientesReceta. */
export function ingredientesDeReceta(datos, recetaId) {
  return datos.ingredientes.filter((i) => i.receta_id === recetaId).map((i) => {
    const a = datos.articulos.find((x) => x.id === i.articulo_id);
    return { nombre: a?.nombre ?? i.texto ?? '', cantidad: i.cantidad, unidad: a?.unidad, nota: i.nota };
  });
}

/** Ingredientes de una receta del recetario de la app ([nombre, cantidad, unidad]). */
export const ingredientesDeRecetario = (r) => r.ingredientes.map(([nombre, cantidad, unidad]) => ({ nombre, cantidad, unidad, nota: null }));

// La tabla se descarga una vez (unos 30 kB) y se guarda.
let promesa = null;
export function cargarTabla() {
  promesa ??= fetch(new URL('../nutricion.json', import.meta.url))
    .then((r) => { if (!r.ok) throw new Error(`nutricion.json: ${r.status}`); return r.json(); })
    .then(prepararTabla)
    .catch((e) => { promesa = null; throw e; });
  return promesa;
}

/** "1.234" / "12,5": números para leer, sin decimales de más. */
export function cifra(n, dec = 0) {
  const [ent, decs] = String(redondear(n, dec)).split('.');
  return ent.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (decs ? `,${decs}` : '');
}
