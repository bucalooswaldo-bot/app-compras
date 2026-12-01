// Personas de la casa: lo que necesita cada una al día, sus alergias y su dieta.
// Todo orientativo (no es consejo médico). Los datos se guardan solo en este móvil: son datos de salud.
// Funciones puras salvo leer/guardar; se prueban con `node --test`.

import { normalizar } from './logica.js';

export const ACTIVIDADES = [
  ['sentado', 'Casi siempre sentado', 1.2],
  ['poco', 'Camina o está de pie a ratos', 1.375],
  ['moderado', 'Hace ejercicio 3 a 5 días', 1.55],
  ['mucho', 'Ejercicio casi a diario o trabajo físico', 1.725],
];
export const OBJETIVOS = [
  ['mantener', 'Mantener el peso', 1],
  ['perder', 'Perder peso poco a poco', 0.85],
  ['ganar', 'Ganar peso', 1.1],
];

// Palabras de los ingredientes (sin tildes) que delatan cada alérgeno o lo que una dieta no come.
const CERDO = 'cerdo|jamon|chorizo|morcilla|bacon|panceta|tocino|salchicha|lacon|sobrasada|fuet|codillo|cochinillo|secreto|presa iberica|oreja|manteca de cerdo|chicharron|costillas saladas|hueso de jamon|lomo de cerdo|lomo en|carrilleras de cerdo|paleta de cerdo|salami|chistorra|butifarra|carne picada(?! de (ternera|vacuno|pollo|pavo))|gelatina';
const CARNE = `${CERDO}|pollo|pavo|ternera|vacuno|buey|cordero|conejo|carne|codorni|perdi|patos?(?![a-z])|higad|higado|lengua|callos|rabo|morro|pata de|gallina|entrecot|carrillera|morcillo|jarrete|foie|carcasa|hueso|gelatina|ribeye|solomillo|alitas|muslos|pechuga|filetes de|medallones|caldo de cocido|caldo de carne`;
const PESCADO = 'pescado|merluza|bacalao|atun|bonito|salmon|sardina|boqueron|anchoa|caballa|chicharro|dorada|lubina|besugo|rodaballo|lenguado|gallo(?![a-z])|rape|cherne|sama|vieja|abadejo|rosada|panga|fletan|cabracho|trucha|pez espada|cazon|tollo|ventresca|palitos de cangrejo|caldo de pescado|espinas';
const MARISCO = 'gamba|gambon|langostino|camaron|cangrejo|centollo|buey de mar|bogavante|langosta|cigala|almeja|mejillon|berberecho|navaja|vieira|zamburi|lapa|calamar|chipiron|sepia|chocos?(?![a-z])|pulpo|caracol|ostra|marisco';
const LACTEOS = 'leche(?! de (coco|almendra|soja|avena|arroz))|nata|queso|mantequilla|yogur|crema pastelera|bechamel|dulce de leche|natillas|mascarpone|ricotta|burrata|quesito|helado|cuajada|requeson|kefir|mozzarella|parmesano|feta|brie|camembert|gorgonzola';
const HUEVO = 'huevo|clara|yema|mayonesa|alioli|soletilla|merengue|tortellini|raviolis|pasta fresca';
const GLUTEN = '(?<!sin gluten )(harina(?! de (maiz|millo|garbanzo|arroz|almortas|almendra))|pan(es)?(?![a-z])|pasta(?! de miso)|espagueti|macarron|tallarin|fideo(?!s de arroz)|cuscus|cerveza|galleta|hojaldre|masa |bizcocho|tortillas de trigo|oblea|placas de|ravioli|tortellini|noqui|gnocchi|cebada|centeno|seitan|salsa de soja|tartaleta|volovan|croissant|pita|picatoste|couscous|bulgur|espelta|gofio|copos de avena|avena|granola|tostada|crackers|torta de gazpacho)';

export const ALERGENOS = [
  ['gluten', 'Gluten (celiaquía)', GLUTEN],
  ['lacteos', 'Leche y lácteos', LACTEOS],
  ['huevo', 'Huevo', HUEVO],
  ['frutos_secos', 'Frutos secos', 'almendra|nuez(?! moscada)|nueces|avellana|pistacho|pinon|anacardo|castana|macadamia|crema de cacao|turron|pesto|praline|mazapan'],
  ['cacahuete', 'Cacahuete', 'cacahuete|mani\\b|crema de cacahuete'],
  ['marisco', 'Marisco', MARISCO],
  ['pescado', 'Pescado', PESCADO],
  ['soja', 'Soja', 'soja|tofu|miso|edamame'],
  ['sesamo', 'Sésamo', 'sesamo|tahini|hummus'],
  ['mostaza', 'Mostaza', 'mostaza'],
  ['apio', 'Apio', 'apio'],
];

export const DIETAS = [
  ['vegetariana', 'Vegetariana', `${CARNE}|${PESCADO}|${MARISCO}`],
  ['vegana', 'Vegana', `${CARNE}|${PESCADO}|${MARISCO}|${LACTEOS}|${HUEVO}|miel`],
  ['sin_cerdo', 'Sin cerdo', CERDO],
  ['poca_sal', 'Poca sal', null],
];

const re = (fuente) => new RegExp(`(^|[^a-z])(${fuente})`, 'i');
const REGLAS = Object.fromEntries([...ALERGENOS, ...DIETAS].filter(([, , f]) => f).map(([id, , f]) => [id, re(f)]));
const textoIng = (nombre) => ` ${normalizar(nombre).replace(/ñ/g, 'n')} `;

/**
 * Qué ingredientes de una receta chocan con una alergia o dieta.
 * nombres: nombres de los ingredientes. Devuelve { gluten: ['Harina de trigo'], ... } solo con lo que choca.
 * etiquetas: las de la receta ("Sin gluten" quita el aviso de gluten).
 */
export function choques(nombres, ids, etiquetas = []) {
  const sinGluten = etiquetas.some((e) => normalizar(e) === 'sin gluten');
  const out = {};
  for (const id of ids) {
    const regla = REGLAS[id];
    if (!regla || (id === 'gluten' && sinGluten)) continue;
    const malos = nombres.filter((n) => regla.test(textoIng(n)));
    if (malos.length) out[id] = malos;
  }
  return out;
}

export const nombreDe = (id) => [...ALERGENOS, ...DIETAS].find((x) => x[0] === id)?.[1] ?? id;

/** Edad en años a partir del año de nacimiento o la edad tal cual. */
const edadDe = (p) => Number(p.edad) || 0;

/** ¿Se le puede poner objetivo de peso? Solo a adultos, sin embarazo ni lactancia. */
export const admiteObjetivo = (p) => edadDe(p) >= 18 && !p.embarazo;

/**
 * Lo que necesita al día (orientativo). Adultos: fórmula de Mifflin-St Jeor por la actividad.
 * Niños y adolescentes: valores medios por edad (EFSA), según la actividad.
 * Devuelve null si faltan datos.
 */
export function necesidades(p) {
  const edad = edadDe(p), peso = Number(p.peso), altura = Number(p.altura);
  const act = ACTIVIDADES.find((a) => a[0] === p.actividad)?.[2] ?? 1.375;
  if (!edad) return null;
  let kcal;
  if (edad < 18) {
    // Aproximado por edad para una actividad media; se ajusta un poco por la actividad.
    const tabla = p.sexo === 'hombre'
      ? [[3, 1100], [6, 1400], [9, 1700], [12, 2000], [15, 2500], [18, 2800]]
      : [[3, 1000], [6, 1300], [9, 1550], [12, 1850], [15, 2100], [18, 2200]];
    kcal = (tabla.find(([hasta]) => edad < hasta) ?? tabla.at(-1))[1] * (act / 1.55) ** 0.5;
  } else {
    if (!peso || !altura) return null;
    const basal = 10 * peso + 6.25 * altura - 5 * edad + (p.sexo === 'hombre' ? 5 : -161);
    kcal = basal * act;
    if (p.embarazo) kcal += 350;
    else if (admiteObjetivo(p)) {
      const f = OBJETIVOS.find((o) => o[0] === p.objetivo)?.[2] ?? 1;
      const minimo = Math.max(basal, p.sexo === 'hombre' ? 1500 : 1200);
      kcal = Math.max(kcal * f, f < 1 ? minimo : 0);
    }
  }
  kcal = Math.round(kcal / 50) * 50;
  const protPorKg = edad >= 65 ? 1.0 : 0.83;
  return {
    kcal,
    prot: peso ? Math.round(peso * protPorKg) : Math.round((kcal * 0.12) / 4),
    hc: Math.round((kcal * 0.5) / 4),           // la mitad de las calorías
    azu: Math.round((kcal * 0.1) / 4),          // como mucho, el 10 %
    gra: Math.round((kcal * 0.3) / 9),          // en torno al 30 %
    sat: Math.round((kcal * 0.1) / 9),          // como mucho, el 10 %
    fib: edad < 18 ? Math.min(25, edad + 10) : 25,
    sal: p.dietas?.includes('poca_sal') ? 4 : 5,
  };
}

/** Cuántas raciones "normales" (de 2.000 kcal al día) come esta persona: 0,8, 1, 1,3... */
export const factorRacion = (p) => Math.round(((necesidades(p)?.kcal ?? 2000) / 2000) * 10) / 10;

/** Raciones para la casa: la suma de lo de cada uno, redondeada (mínimo 1). */
export function racionesCasa(perfiles) {
  if (!perfiles.length) return null;
  return Math.max(1, Math.round(perfiles.reduce((t, p) => t + factorRacion(p), 0)));
}

/** Alergias y dietas de toda la casa juntas (lo que no debe proponerse a nadie). */
export const restriccionesCasa = (perfiles) => [...new Set(perfiles.flatMap((p) => [...(p.alergias ?? []), ...(p.dietas ?? []).filter((d) => d !== 'poca_sal')]))];

// --- Guardado en el móvil --------------------------------------------------
const CLAVE = 'menuda-perfiles';
export function leerPerfiles() {
  try { return JSON.parse(localStorage.getItem(CLAVE) ?? '[]'); } catch { return []; }
}
export function guardarPerfiles(lista) {
  try { localStorage.setItem(CLAVE, JSON.stringify(lista)); } catch { /* nada */ }
  try { window.dispatchEvent(new Event('perfiles')); } catch { /* fuera del navegador */ }
}

// --- Lo que no nos gusta (se guarda en el móvil, como las personas) --------
const CLAVE_NO_GUSTA = 'menuda-no-gusta';
/** Alimentos que se suelen pedir quitar; se pueden añadir otros escribiéndolos. */
export const NO_GUSTA_COMUNES = [
  'Aceitunas', 'Alcaparras', 'Anchoas', 'Apio', 'Berenjena', 'Brócoli', 'Calabacín', 'Callos', 'Cebolla', 'Champiñones',
  'Cilantro', 'Coles de Bruselas', 'Coliflor', 'Conejo', 'Cordero', 'Espinacas', 'Garbanzos', 'Guisantes', 'Hígado',
  'Lentejas', 'Mejillones', 'Morcilla', 'Nata', 'Pepino', 'Pimiento verde', 'Pimiento rojo', 'Piña', 'Pulpo', 'Queso azul',
  'Remolacha', 'Sardinas', 'Setas', 'Tomate', 'Zanahoria',
];
export function leerNoGusta() {
  try { const l = JSON.parse(localStorage.getItem(CLAVE_NO_GUSTA) ?? '[]'); return Array.isArray(l) ? l : []; } catch { return []; }
}
export function guardarNoGusta(lista) {
  try { localStorage.setItem(CLAVE_NO_GUSTA, JSON.stringify(lista)); } catch { /* nada */ }
  try { window.dispatchEvent(new Event('perfiles')); } catch { /* fuera del navegador */ }
}
const escaparRe = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/**
 * Qué ingredientes llevan algo que no gusta. noGusta: ['Cilantro', 'Setas'].
 * Devuelve [{ que: 'Cilantro', ings: ['Cilantro fresco'] }] solo con lo que aparece.
 * Cuenta el plural («setas» vale para «seta») y no confunde palabras («pera» no salta con «pimienta»).
 */
export function noGustaEn(nombres, noGusta) {
  const out = [];
  for (const que of noGusta) {
    const base = normalizar(que).replace(/ñ/g, 'n').replace(/(es|s)$/, '');
    if (base.length < 2) continue;
    const r = new RegExp(`(^|[^a-z])${escaparRe(base)}(s|es)?([^a-z]|$)`);
    const ings = nombres.filter((n) => r.test(textoIng(n)));
    if (ings.length) out.push({ que, ings });
  }
  return out;
}
