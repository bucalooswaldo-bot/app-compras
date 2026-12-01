// Pestaña «Casa»: quién come, lo que comemos y lo que no nos gusta, gastos y ajustes.
import { html, useState } from '../vendor/preact-htm.js';
import { guardarPerfiles, guardarNoGusta, NO_GUSTA_COMUNES, nombreDe } from './perfiles.js';
import { usePerfiles, useNoGusta, EditarPersona } from './perfiles-vista.js';
import { normalizar } from './logica.js';
import { Hoja } from './app.js';

const COLORES = ['#b8492b', '#2c6a45', '#c9862f', '#5b6fb3', '#9a4f7d', '#3f8a8a'];
const mayuscula = (t) => t.charAt(0).toUpperCase() + t.slice(1);

/** Hoja con buscador y casillas para elegir lo que no gusta en casa. */
export function NoNosGusta({ onCerrar }) {
  const guardado = useNoGusta();
  const [elegidos, setElegidos] = useState(guardado);
  const [buscar, setBuscar] = useState('');
  const q = normalizar(buscar).trim();
  const todos = [...new Set([...guardado, ...NO_GUSTA_COMUNES])].sort((a, b) => a.localeCompare(b, 'es'));
  const visibles = todos.filter((x) => normalizar(x).includes(q));
  const nuevo = q.length >= 2 && !todos.some((x) => normalizar(x) === q) ? mayuscula(buscar.trim()) : null;
  const tiene = (x) => elegidos.some((y) => normalizar(y) === normalizar(x));
  const cambiar = (x) => setElegidos(tiene(x) ? elegidos.filter((y) => normalizar(y) !== normalizar(x)) : [...elegidos, x]);
  const guardar = () => { guardarNoGusta(elegidos); onCerrar(); };
  return html`<${Hoja} titulo="Lo que no nos gusta" onCerrar=${onCerrar}>
    <p class="texto-suave">No se proponen en el menú ni en las ideas, y la receta avisa si lo lleva.</p>
    <input type="search" placeholder="Buscar o escribir un alimento" value=${buscar} onInput=${(e) => setBuscar(e.target.value)} />
    ${nuevo && html`<button class="anadir" onClick=${() => { setElegidos([...elegidos, nuevo]); setBuscar(''); }}>+ Añadir «${nuevo}»</button>`}
    <ul class="casillas">
      ${visibles.map((x) => html`<li><label class="casilla"><span>${x}</span>
        <input type="checkbox" checked=${tiene(x)} onChange=${() => cambiar(x)} /></label></li>`)}
    </ul>
    <div class="pie dos-botones">
      <button class="boton secundario" onClick=${onCerrar}>Cancelar</button>
      <button class="boton grande" onClick=${guardar}>Guardar${elegidos.length ? ` (${elegidos.length})` : ''}</button>
    </div>
  <//>`;
}

export function PantallaCasa({ irA, abrirAjustes }) {
  const perfiles = usePerfiles();
  const noGusta = useNoGusta();
  const [editando, setEditando] = useState(null); // persona o {} para nueva
  const [noGustaAbierto, setNoGustaAbierto] = useState(false);
  const guardar = (p) => {
    guardarPerfiles(perfiles.some((x) => x.id === p.id) ? perfiles.map((x) => (x.id === p.id ? p : x)) : [...perfiles, p]);
    setEditando(null);
  };
  const alergias = [...new Set(perfiles.flatMap((p) => p.alergias ?? []))].map(nombreDe);
  const dietas = [...new Set(perfiles.flatMap((p) => p.dietas ?? []))].map(nombreDe);
  const resumen = (l) => (l.length ? l.join(', ') : 'Ninguna');
  return html`
    <section class="casa">
      <div class="tarjeta-casa">
        <h3>Quién come en casa</h3>
        <div class="personas-casa">
          ${perfiles.map((p, i) => html`<button class="persona-casa" onClick=${() => setEditando(p)}>
            <span class="avatar" style=${`background:${COLORES[i % COLORES.length]}`}>${(p.nombre || '?').charAt(0).toUpperCase()}</span>
            <span>${p.nombre}</span></button>`)}
          <button class="persona-casa" onClick=${() => setEditando({})}>
            <span class="avatar mas" aria-hidden="true">+</span><span>Añadir</span></button>
        </div>
        ${!perfiles.length && html`<p class="meta">Con quién come en casa, el menú ajusta las raciones y avisa de alergias.</p>`}
      </div>

      <div class="tarjeta-casa">
        <h3>Lo que comemos</h3>
        <button class="opcion-casa" onClick=${() => (perfiles.length ? setEditando(perfiles[0]) : setEditando({}))}>
          <span class="ic" aria-hidden="true">⚠️</span><span class="n">Alergias</span><span class="v">${resumen(alergias)}</span></button>
        <button class="opcion-casa" onClick=${() => (perfiles.length ? setEditando(perfiles[0]) : setEditando({}))}>
          <span class="ic" aria-hidden="true">🥗</span><span class="n">Dietas</span><span class="v">${resumen(dietas)}</span></button>
        <button class="opcion-casa" onClick=${() => setNoGustaAbierto(true)}>
          <span class="ic" aria-hidden="true">👎</span><span class="n">Lo que no nos gusta</span>
          <span class="v">${noGusta.length ? noGusta.slice(0, 3).join(', ') + (noGusta.length > 3 ? '…' : '') : '+ Añadir'}</span></button>
        ${perfiles.length > 1 && html`<p class="meta">Alergias y dietas se ponen en cada persona: toca su nombre arriba.</p>`}
      </div>

      <div class="tarjeta-casa">
        <button class="opcion-casa" onClick=${() => irA('gastos')}>
          <span class="ic" aria-hidden="true">💶</span><span class="n">Gastos y tiques</span><span class="v">Ver ›</span></button>
        <button class="opcion-casa" onClick=${abrirAjustes}>
          <span class="ic" aria-hidden="true">⚙️</span><span class="n">Ajustes</span><span class="v">Súper, avisos, colores ›</span></button>
      </div>
      <p class="meta">Personas y gustos se guardan en este móvil.</p>

      ${editando && html`<${EditarPersona} persona=${editando} onCerrar=${() => setEditando(null)} onGuardar=${guardar}
        onBorrar=${() => { guardarPerfiles(perfiles.filter((x) => x.id !== editando.id)); setEditando(null); }} />`}
      ${noGustaAbierto && html`<${NoNosGusta} onCerrar=${() => setNoGustaAbierto(false)} />`}
    </section>`;
}
