import { test } from 'node:test';
import assert from 'node:assert/strict';
import { necesidades, factorRacion, racionesCasa, choques, restriccionesCasa, admiteObjetivo } from '../web/src/perfiles.js';
import { proponerMenu } from '../web/src/menu.js';

const mary = { nombre: 'Mary', sexo: 'mujer', edad: 45, peso: 65, altura: 162, actividad: 'poco', objetivo: 'mantener', alergias: [], dietas: [] };

test('necesidades de un adulto (Mifflin-St Jeor por actividad)', () => {
  // basal = 650 + 1012,5 - 225 - 161 = 1276,5; × 1,375 = 1755 → 1750
  assert.equal(necesidades(mary).kcal, 1750);
  assert.equal(necesidades({ ...mary, objetivo: 'perder' }).kcal, 1500);
  assert.equal(necesidades({ ...mary, sexo: 'hombre', peso: 85, altura: 178, actividad: 'moderado' }).kcal, 2700);
  assert.equal(necesidades({ ...mary, peso: '' }), null);
});

test('perder peso nunca baja de lo seguro', () => {
  const pequena = { ...mary, peso: 48, altura: 150, edad: 70, actividad: 'sentado', objetivo: 'perder' };
  assert.ok(necesidades(pequena).kcal >= 1200);
});

test('a menores y en el embarazo no se pone objetivo', () => {
  assert.equal(admiteObjetivo({ ...mary, edad: 15 }), false);
  assert.equal(admiteObjetivo({ ...mary, embarazo: true }), false);
  const nina = { nombre: 'Lía', sexo: 'mujer', edad: 8, actividad: 'moderado', objetivo: 'perder' };
  assert.equal(necesidades(nina).kcal, 1550);
});

test('raciones de la casa según lo que come cada uno', () => {
  const oswaldo = { ...mary, nombre: 'Oswaldo', sexo: 'hombre', peso: 85, altura: 178, actividad: 'moderado' };
  assert.equal(factorRacion(mary), 0.9);
  assert.equal(factorRacion(oswaldo), 1.4);
  assert.equal(racionesCasa([mary, oswaldo]), 2);
  assert.equal(racionesCasa([]), null);
});

test('alergias y dietas: detecta lo que no se puede comer', () => {
  const ings = ['Harina de trigo', 'Huevos', 'Leche', 'Nuez moscada', 'Panceta', 'Patatas', 'Harina de maíz precocida'];
  assert.deepEqual(choques(ings, ['gluten', 'huevo', 'lacteos', 'frutos_secos', 'sin_cerdo']),
    { gluten: ['Harina de trigo'], huevo: ['Huevos'], lacteos: ['Leche'], sin_cerdo: ['Panceta'] });
  assert.deepEqual(choques(['Leche de coco', 'Chocolate para fundir', 'Gallina o pollo', 'Patatas'], ['lacteos', 'marisco', 'pescado']), {});
  assert.deepEqual(choques(['Pan rallado'], ['gluten'], ['Sin gluten']), {});
  assert.deepEqual(choques(['Calabacín', 'Gambas'], ['vegetariana']), { vegetariana: ['Gambas'] });
  assert.deepEqual(restriccionesCasa([{ alergias: ['gluten'], dietas: ['poca_sal'] }, { alergias: ['gluten', 'huevo'] }]), ['gluten', 'huevo']);
});

test('el menú no propone lo que alguien no puede comer y busca platos equilibrados', () => {
  const datos = {
    recetas: [{ id: 'a', nombre: 'Lasaña', etiquetas: [] }, { id: 'b', nombre: 'Ensalada', etiquetas: [] }, { id: 'c', nombre: 'Pescado', etiquetas: [] }],
    ingredientes: [], despensa: [], plan: [],
  };
  const kcal = { a: 1400, b: 650, c: 600 };
  const p = proponerMenu(datos, { desde: '2026-12-01', dias: 1, momentos: ['comida'], descartar: (r) => r.id === 'c', nutrientes: (r) => ({ kcal: kcal[r.id], sal: 1 }) });
  assert.equal(p[0].receta_id, 'b');
  assert.match(p[0].motivo, /650 kcal/);
});
