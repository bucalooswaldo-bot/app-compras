// Tarjeta de calorías y nutrientes de una receta (se muestra debajo de los ingredientes).
import { html, useState, useEffect, useMemo } from '../vendor/preact-htm.js';
import { cargarTabla, nutrientesReceta, repartir, cifra, REFERENCIA } from './nutricion.js';
import { ParaCadaUno } from './perfiles-vista.js';

const FILAS = [
  ['kcal', 'Calorías', 'kcal', 0],
  ['prot', 'Proteínas', 'g', 0],
  ['hc', 'Hidratos', 'g', 0],
  ['azu', 'de ellos, azúcares', 'g', 0, true],
  ['gra', 'Grasas', 'g', 0],
  ['sat', 'de ellas, saturadas', 'g', 0, true],
  ['fib', 'Fibra', 'g', 0],
  ['sal', 'Sal', 'g', 1],
];
const RESUMEN = [['prot', 'Proteínas'], ['hc', 'Hidratos'], ['gra', 'Grasas'], ['sal', 'Sal']];

const enumerar = (l) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} y ${l.at(-1)}`);
const porcentaje = (n, valor) => Math.round((valor / REFERENCIA[n]) * 100);

/** La tabla de alimentos, cargada una vez. null mientras llega. */
export function useTablaNutricion() {
  const [tabla, setTabla] = useState(null);
  useEffect(() => {
    let vivo = true;
    cargarTabla().then((t) => vivo && setTabla(t)).catch((e) => console.error(e));
    return () => { vivo = false; };
  }, []);
  return tabla;
}

/**
 * ingredientes: [{ nombre, cantidad, unidad, nota }] tal como están en la receta (para `racionesReceta`).
 * raciones: las que se han elegido arriba.
 */
export function Nutricion({ ingredientes, racionesReceta, raciones }) {
  const tabla = useTablaNutricion();
  const calculo = useMemo(() => tabla && nutrientesReceta(tabla, ingredientes, racionesReceta), [tabla, ingredientes, racionesReceta]);
  if (!calculo) return null;
  if (!calculo.contados.length) {
    return html`<section class="nutri"><h3>Calorías y nutrientes</h3>
      <p class="meta">Para calcularlo hacen falta las cantidades de los ingredientes.</p></section>`;
  }
  const { porRacion, paraTodas } = repartir(calculo.total, racionesReceta, raciones);
  const notas = [];
  if (calculo.sinCantidad.length) notas.push(`No se cuenta ${enumerar(calculo.sinCantidad.map((n) => `«${n}»`))} porque no pone cuánto.`);
  if (calculo.noSe.length) notas.push(`No sabemos calcular ${enumerar(calculo.noSe.map((n) => `«${n}»`))}.`);
  if (calculo.ajustes.includes('aceite')) notas.push('El aceite que no dice cuánto se cuenta como una cucharada pequeña por ración.');
  if (calculo.ajustes.includes('freír')) notas.push('Del aceite de freír se cuenta solo lo que suele empapar la comida.');
  if (calculo.ajustes.includes('sal')) notas.push('La sal del agua de cocer se cuenta solo en parte.');
  if (calculo.ajustes.includes('costra')) notas.push('La costra de sal no se cuenta: no se come.');
  if (calculo.salAlGusto) notas.push('Sin contar la sal que se echa al gusto.');
  const contados = [...calculo.contados].sort((a, b) => b.kcal - a.kcal);
  const unaRacion = raciones === 1;
  return html`<section class="nutri" aria-label="Calorías y nutrientes">
    <h3>Calorías y nutrientes</h3>
    <div class="nutri-cabeza">
      <div><strong class="nutri-kcal">${cifra(porRacion.kcal)}</strong> kcal <span class="meta">por ración</span></div>
      ${!unaRacion && html`<div class="meta">Para ${raciones} raciones: <strong>${cifra(paraTodas.kcal)} kcal</strong></div>`}
    </div>
    <div class="nutri-resumen">
      ${RESUMEN.map(([n, nombre]) => html`<div class="nutri-dato">
        <span class="meta">${nombre}</span>
        <strong>${cifra(porRacion[n], n === 'sal' ? 1 : 0)} g</strong>
        <span class="nutri-barra" aria-hidden="true"><span style=${`width:${Math.min(100, porcentaje(n, porRacion[n]))}%`}></span></span>
        <small class="meta">${porcentaje(n, porRacion[n])} % del día</small>
      </div>`)}
    </div>
    <${ParaCadaUno} porRacion=${porRacion} />
    <details class="nutri-mas">
      <summary>Ver todo y de dónde sale</summary>
      <table class="nutri-tabla">
        <thead><tr><th></th><th>1 ración</th>${!unaRacion && html`<th>${raciones} rac.</th>`}<th>% del día</th></tr></thead>
        <tbody>${FILAS.map(([n, nombre, u, dec, sub]) => html`<tr class=${sub ? 'sub' : ''}>
          <td>${nombre}</td>
          <td>${cifra(porRacion[n], dec)} ${u}</td>
          ${!unaRacion && html`<td>${cifra(paraTodas[n], dec)} ${u}</td>`}
          <td>${porcentaje(n, porRacion[n])} %</td>
        </tr>`)}</tbody>
      </table>
      <p class="meta">«% del día»: sobre lo que necesita un adulto medio al día (2.000 kcal). Cada persona necesita más o menos según su edad, su cuerpo y lo que se mueve.</p>
      <h4>Lo que más aporta (receta entera, ${racionesReceta} rac.)</h4>
      <ul class="nutri-ingredientes">
        ${contados.map((c) => html`<li><span>${c.nombre}${c.nota === 'freír' ? ' (lo que empapa)' : c.nota === 'supuesto' ? ' (una cucharada por ración)' : ''}</span><span>${cifra(c.kcal)} kcal</span></li>`)}
      </ul>
    </details>
    <p class="nutri-aviso meta">Aproximado, calculado con los ingredientes y una tabla de alimentos. ${notas.join(' ')}</p>
  </section>`;
}
