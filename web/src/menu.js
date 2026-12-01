// Proponer el menú de la semana con lo que hay en casa y lo que está de oferta.
// Funciones puras: se prueban con `node --test`.

import { sumarDias, normalizar } from './logica.js';

const tiene = (r, etiqueta) => (r.etiquetas ?? []).some((e) => normalizar(e) === normalizar(etiqueta));
/** Las etiquetas de "tipo de plato" (carne, pescado, pasta, cuchara…) para no repetir seguido lo mismo. */
const tipos = (r) => {
  const t = (r.etiquetas ?? []).map(normalizar).filter((e) => !/rapida|ligera|cena|ninos|clasica|canaria|horno|fria|aprovechamiento/.test(e))
    .map((e) => (e === 'legumbres' ? 'cuchara' : e));
  return t.length ? t : [normalizar(r.nombre)];
};
const parecidas = (a, b) => tipos(a).some((t) => tipos(b).includes(t));
/** Recetas de desayuno o merienda: solo se proponen para el desayuno (y no para comer o cenar). */
export const esDeDesayuno = (r) => tiene(r, 'Desayuno') || tiene(r, 'Merienda') || r.tipo === 'Desayunos y meriendas';
/** Calorías por ración que suele tener cada comida (con 2.000 al día). */
const KCAL = { desayuno: 400, comida: 700, cena: 550 };

/**
 * @param {object} datos  { recetas, ingredientes, despensa, plan }
 * @param {{desde:string, dias?:number, momentos?:string[], raciones?:number,
 *          ofertas?:Set<string>, azar?:()=>number, descartar?:(r)=>boolean, nutrientes?:(r)=>({kcal,sal}|null),
 *          pocaSal?:boolean}} op
 *   ofertas: artículos que están de oferta en algún súper; azar: para "otra propuesta"
 *   descartar: recetas que no valen para alguien de casa (alergias, dieta)
 *   nutrientes: kcal y sal por ración de cada receta, para elegir platos equilibrados
 * @returns {{fecha, momento, receta_id, raciones, motivo:string}[]}  solo los huecos libres del plan
 */
export function proponerMenu(datos, {
  desde, dias = 7, momentos = ['comida', 'cena'], raciones = 2, ofertas = new Set(), azar = () => 0.5,
  descartar = () => false, nutrientes = () => null, pocaSal = false,
}) {
  const validas = datos.recetas.filter((r) => !descartar(r));
  const hay = new Map(datos.despensa.filter((d) => d.cantidad > 0).map((d) => [d.articulo_id, d.cantidad]));
  const ingredientes = new Map();
  for (const i of datos.ingredientes) {
    if (i.cantidad == null) continue; // "al gusto": no cuenta
    if (!ingredientes.has(i.receta_id)) ingredientes.set(i.receta_id, []);
    ingredientes.get(i.receta_id).push(i);
  }
  // Lo comido hace poco no se repite
  const recientes = new Map();
  for (const p of datos.plan) {
    if (p.fecha >= sumarDias(desde, -14) && p.fecha < sumarDias(desde, dias)) {
      recientes.set(p.receta_id, (recientes.get(p.receta_id) ?? 0) + 1);
    }
  }
  const usadas = new Map();
  const propuesta = [];
  const ultimas = []; // las dos últimas comidas
  const anotar = (r) => { if (r) { ultimas.unshift(r); ultimas.length = Math.min(ultimas.length, 2); } };

  for (let d = 0; d < dias; d++) {
    const fecha = sumarDias(desde, d);
    for (const momento of momentos) {
      if (datos.plan.some((p) => p.fecha === fecha && p.momento === momento)) {
        if (momento !== 'desayuno') anotar(datos.recetas.find((r) => r.id === datos.plan.find((p) => p.fecha === fecha && p.momento === momento).receta_id));
        continue;
      }
      let mejor = null, nota = -Infinity, motivo = '', kcalMejor = null;
      const desayuno = momento === 'desayuno';
      for (const r of validas) {
        if (esDeDesayuno(r) !== desayuno) continue;
        const ings = ingredientes.get(r.id) ?? [];
        const enCasa = ings.filter((i) => hay.has(i.articulo_id)).length;
        const deOferta = ings.filter((i) => ofertas.has(i.articulo_id)).length;
        let n = (ings.length ? (enCasa / ings.length) * 4 : 0) + deOferta * 0.75;
        if (r.favorita) n += 1;
        if (momento === 'cena' && (tiene(r, 'Cena') || tiene(r, 'Ligera') || tiene(r, 'Rápida'))) n += 1;
        if (momento === 'comida' && tiene(r, 'Cuchara')) n += 0.5;
        if (momento === 'cena' && (tiene(r, 'Cuchara') || tiene(r, 'Legumbres'))) n -= 1;
        // El desayuno se puede repetir más (mucha gente desayuna casi siempre lo mismo).
        n -= ((recientes.get(r.id) ?? 0) * 3 + (usadas.get(r.id) ?? 0) * 8) * (desayuno ? 0.25 : 1);
        if (!desayuno) ultimas.forEach((u, i) => { if (parecidas(u, r)) n -= i === 0 ? 2 : 1; });
        // Equilibrio: un desayuno ronda las 400 kcal por ración, una comida las 700 y una cena las 550.
        const nu = nutrientes(r);
        if (nu) {
          n -= Math.abs(nu.kcal - (KCAL[momento] ?? 700)) / 200;
          if (nu.sal > (pocaSal ? 1.5 : 2.5)) n -= 1.5;
          // Lo que falte o sobre en el día: si la comida fue fuerte, la cena más ligera
          const anterior = momento === 'cena' ? propuesta.find((p) => p.fecha === fecha && p.momento === 'comida') : null;
          if (anterior?.kcal && anterior.kcal > 800 && nu.kcal > 550) n -= 1;
        }
        n += azar() * 1.5;
        if (n > nota) {
          nota = n; mejor = r;
          motivo = [enCasa && `${enCasa} de ${ings.length} ingredientes en casa`, deOferta && `${deOferta} de oferta`,
            r.favorita && 'favorita', nu && `${Math.round(nu.kcal)} kcal por ración`].filter(Boolean).join(' · ');
          kcalMejor = nu?.kcal ?? null;
        }
      }
      if (!mejor) continue;
      usadas.set(mejor.id, (usadas.get(mejor.id) ?? 0) + 1);
      propuesta.push({ fecha, momento, receta_id: mejor.id, raciones, motivo, kcal: kcalMejor });
      if (!desayuno) anotar(mejor);
    }
  }
  return propuesta;
}
