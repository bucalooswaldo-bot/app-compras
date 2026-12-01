// Ficha de receta para las cuadrículas de Recetas: foto grande, corazón y datos cortos debajo.
import { html } from '../vendor/preact-htm.js';
import { FotoIdea } from './inicio.js';

const EUROS = { bajo: '€', medio: '€€', alto: '€€€' };

/** «45 min · fácil · €» con lo que se sepa de la receta. */
export const datosCortos = (r) => [r.tiempo_min && `${r.tiempo_min} min`, r.dificultad?.toLowerCase(), EUROS[r.coste]].filter(Boolean).join(' · ');

/**
 * receta: la receta; url: su foto (o null); favorita: si lleva el corazón lleno;
 * onAbrir: al tocar la ficha; onCorazon: al tocar el corazón; extra: texto pequeño (tipo, «✓ revisada»…).
 */
export function FichaReceta({ receta: r, url, favorita, onAbrir, onCorazon, extra = '' }) {
  return html`<li class="ficha-receta">
    <button class="ficha-boton" onClick=${onAbrir} aria-label=${`Ver ${r.nombre}`}>
      <${FotoIdea} receta=${r} url=${url} />
      <span class="ficha-texto">
        <strong>${r.nombre}</strong>
        <small>${[datosCortos(r), extra].filter(Boolean).join(' · ')}</small>
      </span>
    </button>
    <button class="corazon ${favorita ? 'lleno' : ''}" aria-pressed=${!!favorita}
      aria-label=${favorita ? 'Quitar de favoritas' : 'Guardar en favoritas'} onClick=${onCorazon}>${favorita ? '♥' : '♡'}</button>
  </li>`;
}
