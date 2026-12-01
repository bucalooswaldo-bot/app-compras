// Ajustes → Personas de casa, y avisos por persona en las recetas.
import { html, useState, useEffect } from '../vendor/preact-htm.js';
import {
  ACTIVIDADES, OBJETIVOS, ALERGENOS, DIETAS, necesidades, factorRacion, admiteObjetivo, choques, nombreDe,
  leerPerfiles, guardarPerfiles, leerNoGusta, noGustaEn,
} from './perfiles.js';
import { cifra } from './nutricion.js';
import { Hoja, BotonSeguro } from './app.js';

/** Las personas de la casa guardadas en este móvil (se actualiza al cambiarlas). */
export function usePerfiles() {
  const [lista, setLista] = useState(leerPerfiles);
  useEffect(() => {
    const al = () => setLista(leerPerfiles());
    window.addEventListener('perfiles', al);
    window.addEventListener('storage', al);
    return () => { window.removeEventListener('perfiles', al); window.removeEventListener('storage', al); };
  }, []);
  return lista;
}

const Chips = ({ opciones, valor, onCambio, multiple = false }) => html`<div class="chips chips-envuelve">
  ${opciones.map(([id, nombre]) => {
    const activo = multiple ? valor.includes(id) : valor === id;
    return html`<button type="button" class="chip ${activo ? 'activo' : ''}"
      onClick=${() => onCambio(multiple ? (activo ? valor.filter((x) => x !== id) : [...valor, id]) : id)}>${nombre}</button>`;
  })}
</div>`;

const VACIA = { nombre: '', sexo: 'mujer', edad: '', peso: '', altura: '', actividad: 'poco', objetivo: 'mantener', embarazo: false, alergias: [], dietas: [] };

export function EditarPersona({ persona, onGuardar, onBorrar, onCerrar }) {
  const [f, setF] = useState({ ...VACIA, ...persona });
  const poner = (k) => (v) => setF((p) => ({ ...p, [k]: v }));
  const n = necesidades(f);
  const conObjetivo = admiteObjetivo(f);
  const adulto = Number(f.edad) >= 18;
  const listo = f.nombre.trim() && Number(f.edad) > 0 && (!adulto || (Number(f.peso) > 0 && Number(f.altura) > 0));
  return html`<${Hoja} titulo=${persona?.id ? f.nombre || 'Persona' : 'Añadir persona'} onCerrar=${onCerrar}>
    <label>Nombre<input value=${f.nombre} onInput=${(e) => poner('nombre')(e.target.value)} placeholder="Mary" /></label>
    <${Chips} opciones=${[['mujer', 'Mujer'], ['hombre', 'Hombre']]} valor=${f.sexo} onCambio=${poner('sexo')} />
    <div class="tres">
      <label>Edad<input inputmode="numeric" value=${f.edad} onInput=${(e) => poner('edad')(e.target.value.replace(/\D/g, ''))} /></label>
      <label>Peso (kg)<input inputmode="decimal" value=${f.peso} onInput=${(e) => poner('peso')(e.target.value.replace(',', '.'))} /></label>
      <label>Altura (cm)<input inputmode="numeric" value=${f.altura} onInput=${(e) => poner('altura')(e.target.value.replace(/\D/g, ''))} /></label>
    </div>
    <h4>¿Cuánto se mueve?</h4>
    <${Chips} opciones=${ACTIVIDADES} valor=${f.actividad} onCambio=${poner('actividad')} />
    ${f.sexo === 'mujer' && adulto && html`<label class="casilla"><input type="checkbox" checked=${f.embarazo}
      onChange=${(e) => poner('embarazo')(e.target.checked)} /> Embarazada o dando el pecho</label>`}
    <h4>Objetivo</h4>
    ${conObjetivo
      ? html`<${Chips} opciones=${OBJETIVOS} valor=${f.objetivo} onCambio=${poner('objetivo')} />`
      : html`<p class="meta">${f.embarazo ? 'En el embarazo y la lactancia no se pone objetivo de peso: pregunta a tu médico o matrona.'
        : 'A los menores no se les pone objetivo de peso: para eso, mejor el pediatra.'}</p>`}
    <h4>Alergias e intolerancias</h4>
    <${Chips} opciones=${ALERGENOS} valor=${f.alergias} multiple onCambio=${poner('alergias')} />
    <h4>Dieta</h4>
    <${Chips} opciones=${DIETAS} valor=${f.dietas} multiple onCambio=${poner('dietas')} />
    ${n && html`<div class="nutri persona-necesita">
      <p><strong class="nutri-kcal">${cifra(n.kcal)}</strong> kcal al día <span class="meta">(más o menos)</span></p>
      <p class="meta">Unos ${n.prot} g de proteínas, ${n.hc} g de hidratos, ${n.gra} g de grasas, ${n.fib} g de fibra
        y como mucho ${n.sal} g de sal. Come como ${cifra(factorRacion(f), 1)} ${factorRacion(f) === 1 ? 'ración' : 'raciones'} de las de la app.</p>
    </div>`}
    <p class="meta">Es una orientación, no un consejo médico. Si tienes una enfermedad, una alergia grave o quieres un cambio grande de peso, consulta con tu médico o con un dietista-nutricionista.
      Estos datos se guardan solo en este móvil.</p>
    <div class="pie">
      ${persona?.id && html`<${BotonSeguro} texto="Quitar" pregunta=${`¿Quitar a ${f.nombre}?`} si="Sí, quitar" onClick=${onBorrar} />`}
      <button class="boton grande" disabled=${!listo} onClick=${() => onGuardar({ ...f, nombre: f.nombre.trim(), id: f.id ?? `p${Date.now()}` })}>Guardar</button>
    </div>
  <//>`;
}

/** Ajustes → Personas de casa. */
export function PersonasCasa() {
  const perfiles = usePerfiles();
  const [editando, setEditando] = useState(null); // persona o {} para nueva
  const guardar = (p) => {
    const lista = perfiles.some((x) => x.id === p.id) ? perfiles.map((x) => (x.id === p.id ? p : x)) : [...perfiles, p];
    guardarPerfiles(lista);
    setEditando(null);
  };
  return html`
    <h3>Personas de casa</h3>
    <p class="texto-suave">Con la edad, el peso y cuánto se mueve cada uno, la app calcula lo que necesita al día, ajusta las raciones del menú y avisa de alergias. Se guarda solo en este móvil.</p>
    <ul class="filas">
      ${perfiles.map((p) => {
        const n = necesidades(p);
        const extra = [...(p.alergias ?? []), ...(p.dietas ?? [])].map(nombreDe);
        return html`<li><button class="tarjeta persona" onClick=${() => setEditando(p)}>
          <span class="nombre">${p.nombre}</span>
          <small class="meta">${[n && `${cifra(n.kcal)} kcal al día`, ...extra].filter(Boolean).join(' · ')}</small>
        </button></li>`;
      })}
    </ul>
    <button class="anadir" onClick=${() => setEditando({})}>+ Añadir persona</button>
    ${editando && html`<${EditarPersona} persona=${editando} onCerrar=${() => setEditando(null)} onGuardar=${guardar}
      onBorrar=${() => { guardarPerfiles(perfiles.filter((x) => x.id !== editando.id)); setEditando(null); }} />`}`;
}

/** Lo que no gusta en casa (se actualiza al cambiarlo). */
export function useNoGusta() {
  const [lista, setLista] = useState(leerNoGusta);
  useEffect(() => {
    const al = () => setLista(leerNoGusta());
    window.addEventListener('perfiles', al);
    window.addEventListener('storage', al);
    return () => { window.removeEventListener('perfiles', al); window.removeEventListener('storage', al); };
  }, []);
  return lista;
}

/** Aviso en una receta si choca con la alergia o la dieta de alguien de casa, o lleva algo que no gusta. */
export function AvisoPersonas({ nombres, etiquetas }) {
  const perfiles = usePerfiles();
  const disgustos = noGustaEn(nombres, useNoGusta());
  const avisos = perfiles.flatMap((p) => {
    const c = choques(nombres, [...(p.alergias ?? []), ...(p.dietas ?? [])], etiquetas);
    return Object.entries(c).map(([id, ings]) => ({ quien: p.nombre, id, ings }));
  });
  if (!avisos.length && !disgustos.length) return null;
  return html`<div class="aviso-personas" role="note">
    ${disgustos.map((d) => html`<p>👎 Lleva <b>${d.que.toLowerCase()}</b>, que no les gusta <span class="meta">(${d.ings.join(', ')})</span></p>`)}
    ${avisos.map((a) => html`<p>⚠️ <b>${a.quien}</b>: ${ALERGENOS.some((x) => x[0] === a.id) ? `lleva ${nombreDe(a.id).toLowerCase()} ` : `no es ${nombreDe(a.id).toLowerCase()} `}
      <span class="meta">(${a.ings.join(', ')})</span></p>`)}
    ${avisos.length > 0 && html`<p class="meta">Revisa también las etiquetas de lo que compres: pueden llevar trazas.</p>`}
  </div>`;
}

/** En la tarjeta de nutrientes: qué parte del día es una ración para cada persona. */
export function ParaCadaUno({ porRacion }) {
  const perfiles = usePerfiles().map((p) => ({ p, n: necesidades(p) })).filter((x) => x.n);
  if (!perfiles.length) return null;
  return html`<ul class="nutri-ingredientes para-cada-uno">
    ${perfiles.map(({ p, n }) => {
      const f = factorRacion(p);
      return html`<li><span>${p.nombre} <small class="meta">(${cifra(f, 1)} rac.)</small></span>
        <span>${Math.round(((porRacion.kcal * f) / n.kcal) * 100)} % de su día${porRacion.sal * f > n.sal / 2 ? ' · mucha sal' : ''}</span></li>`;
    })}
  </ul>`;
}
