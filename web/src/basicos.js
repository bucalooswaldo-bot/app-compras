// «Lo básico que siempre hay»: rellenar la despensa vacía de un toque, marcando casillas.
import { html, useState } from '../vendor/preact-htm.js';
import { normalizar } from './logica.js';
import { ARTICULOS } from './recetas-inicio.js';
import { Hoja, mostrarAviso, obtenerArticulo } from './app.js';

/** [nombre, cantidad que se apunta al marcarlo, unidad y sección si el artículo aún no existe]. */
export const BASICOS = [
  ['Aceite de oliva', 1000, 'ml', 'Despensa'], ['Sal', 1000, 'g', 'Despensa'], ['Azúcar', 1000, 'g', 'Despensa'],
  ['Huevos', 12, 'ud', 'Lácteos y huevos'], ['Leche', 1000, 'ml', 'Lácteos y huevos'], ['Arroz', 1000, 'g', 'Despensa'],
  ['Macarrones', 500, 'g', 'Despensa'], ['Lentejas', 500, 'g', 'Despensa'], ['Garbanzos cocidos', 400, 'g', 'Despensa'],
  ['Papas', 2000, 'g', 'Frutas y verduras'], ['Cebolla', 3, 'ud', 'Frutas y verduras'], ['Ajo', 1, 'ud', 'Frutas y verduras'],
  ['Tomate triturado', 400, 'g', 'Despensa'], ['Atún en lata', 3, 'ud', 'Despensa'], ['Harina de trigo', 1000, 'g', 'Despensa'],
  ['Gofio', 1000, 'g', 'Despensa'], ['Café', 250, 'g', 'Despensa'], ['Pimienta negra', 50, 'g', 'Despensa'],
  ['Pimentón', 75, 'g', 'Despensa'], ['Vinagre', 500, 'ml', 'Despensa'], ['Mantequilla', 250, 'g', 'Lácteos y huevos'],
];
/** Los que casi todo el mundo tiene: salen marcados. */
const MARCADOS = new Set(['Aceite de oliva', 'Sal', 'Azúcar', 'Huevos', 'Leche', 'Arroz', 'Papas', 'Cebolla', 'Ajo']);

export function AnadirBasicos({ almacen, datos, onCerrar }) {
  const yaHay = (nombre) => datos.despensa.some((d) => d.cantidad > 0
    && normalizar(datos.articulos.find((a) => a.id === d.articulo_id)?.nombre ?? '') === normalizar(nombre));
  const lista = BASICOS.filter(([n]) => !yaHay(n));
  const [marcados, setMarcados] = useState(() => new Set(lista.map(([n]) => n).filter((n) => MARCADOS.has(n))));
  const [guardando, setGuardando] = useState(false);
  const cambiar = (n) => { const s = new Set(marcados); s.has(n) ? s.delete(n) : s.add(n); setMarcados(s); };
  const guardar = async () => {
    setGuardando(true);
    try {
      for (const [nombre, cantidad, unidad, categoria] of lista.filter(([n]) => marcados.has(n))) {
        const [u, c] = ARTICULOS[nombre] ?? [unidad, categoria];
        const a = await obtenerArticulo(almacen, nombre, u, c);
        // Si el artículo ya existía con otra unidad, se apunta 1 (un paquete, un bote…)
        await almacen.fijarDespensa(a.id, { cantidad: a.unidad === unidad ? cantidad : 1 });
      }
      mostrarAviso(`${marcados.size} cosas apuntadas en «En casa»`);
      onCerrar();
    } catch (e) {
      console.error(e);
      mostrarAviso(`No se pudo guardar: ${e.message ?? e}`);
      setGuardando(false);
    }
  };
  return html`<${Hoja} titulo="Lo básico que siempre hay" onCerrar=${onCerrar}>
    <p class="texto-suave">Marca lo que hay ahora en casa. Luego puedes cambiar cada cantidad cuando quieras.</p>
    ${!lista.length && html`<p class="vacio">Ya tienes apuntado todo lo básico.</p>`}
    <ul class="casillas">
      ${lista.map(([n]) => html`<li><label class="casilla"><span>${n}</span>
        <input type="checkbox" checked=${marcados.has(n)} onChange=${() => cambiar(n)} /></label></li>`)}
    </ul>
    <div class="pie">
      <button class="boton grande" disabled=${!marcados.size || guardando} onClick=${guardar}>
        ${guardando ? 'Guardando…' : `Guardar en «En casa» (${marcados.size})`}</button>
    </div>
  <//>`;
}
