import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { prepararTabla, buscarAlimento, leerCantidad, nutrientesReceta, repartir, ingredientesDeRecetario } from '../web/src/nutricion.js';

const tabla = prepararTabla(JSON.parse(fs.readFileSync(new URL('../web/nutricion.json', import.meta.url), 'utf8')));
const recetario = JSON.parse(fs.readFileSync(new URL('../web/recetario.json', import.meta.url), 'utf8')).recetas;

test('encuentra el alimento aunque el nombre lleve más cosas', () => {
  assert.equal(buscarAlimento(tabla, 'Cebolla'), 'cebolla');
  assert.equal(buscarAlimento(tabla, '½ cebolla'), 'cebolla');
  assert.equal(buscarAlimento(tabla, 'Aceite de oliva virgen extra'), 'aceite de oliva');
  assert.equal(buscarAlimento(tabla, 'Plátanos maduros'), 'platano');
  assert.equal(buscarAlimento(tabla, 'Caldo de pescado o pollo'), 'caldo de pescado');
  assert.equal(buscarAlimento(tabla, 'Leche de almendra o la leche que prefieras'), 'leche de almendra');
  assert.equal(buscarAlimento(tabla, 'Ngredientes'), null);
});

test('lee cantidades de casa', () => {
  assert.deepEqual(leerCantidad('2 cda'), { g: 30, medida: true });
  assert.deepEqual(leerCantidad('200 g'), { g: 200 });
  assert.deepEqual(leerCantidad('1/2 cdta'), { g: 2.5, medida: true });
  assert.deepEqual(leerCantidad('2 ud, Medianas'.split(',')[0]), { ud: 2 });
  assert.deepEqual(leerCantidad('½ cucharadita de comino'), { g: 2.5, medida: true });
});

test('suma una receta sencilla y reparte por raciones', () => {
  const n = nutrientesReceta(tabla, [
    { nombre: 'Huevos', cantidad: 4, unidad: 'ud' },          // 4 × 55 g
    { nombre: 'Patatas', cantidad: 500, unidad: 'g' },
    { nombre: 'Aceite de oliva', cantidad: null, unidad: 'ml', nota: '2 cda' },
    { nombre: 'Sal', cantidad: null, unidad: 'g' },
  ], 2);
  assert.equal(n.contados.length, 3);
  assert.ok(n.salAlGusto);
  const huevos = n.contados.find((c) => c.nombre === 'Huevos');
  assert.equal(huevos.g, 220);
  // 220 g de huevo (143) + 500 g de patata (77) + 30 g de aceite (884) ≈ 965 kcal
  assert.ok(Math.abs(n.total.kcal - 965) < 15, n.total.kcal);
  const { porRacion, paraTodas } = repartir(n.total, 2, 6);
  assert.ok(Math.abs(porRacion.kcal * 6 - paraTodas.kcal) < 0.001);
  assert.ok(Math.abs(paraTodas.kcal - n.total.kcal * 3) < 0.001);
});

test('aceite de freír, sal del agua y aceite sin cantidad', () => {
  const frito = nutrientesReceta(tabla, [{ nombre: 'Aceite de oliva', cantidad: 800, unidad: 'ml' }], 4);
  assert.ok(frito.ajustes.includes('freír'));
  assert.ok(frito.total.kcal < 800 * 0.92 * 8.84 * 0.2);
  const cocer = nutrientesReceta(tabla, [{ nombre: 'Sal gruesa', cantidad: 70, unidad: 'g' }], 4);
  assert.ok(Math.abs(cocer.total.sal - 7) < 0.3, cocer.total.sal); // 7 g de sal gruesa (la décima parte)
  const costra = nutrientesReceta(tabla, [{ nombre: 'Sal gruesa', cantidad: 2000, unidad: 'g' }], 4);
  assert.equal(costra.total.sal, 0);
  const chorrito = nutrientesReceta(tabla, [{ nombre: 'Aceite de oliva', cantidad: null, unidad: 'ml' }], 4);
  assert.ok(chorrito.ajustes.includes('aceite'));
  assert.ok(Math.abs(chorrito.total.kcal - 40 * 0.92 * 8.84) < 1);
});

test('gramos apuntados como unidades y notas sin unidad', () => {
  const n = nutrientesReceta(tabla, [
    { nombre: 'Cebolla', cantidad: 600, unidad: 'ud' },
    { nombre: 'Tomate triturado', cantidad: null, unidad: 'ud', nota: '200 ml' },
    { nombre: 'Caldo de pollo', cantidad: null, unidad: 'ml', nota: '150 ud' },
  ], 4);
  assert.deepEqual(n.contados.map((c) => c.g), [600, 200, 150]);
});

test('todo el recetario de la app sale con calorías razonables', () => {
  for (const r of recetario) {
    const n = nutrientesReceta(tabla, ingredientesDeRecetario(r), r.raciones);
    assert.equal(n.noSe.length, 0, `${r.nombre}: no se sabe ${n.noSe}`);
    const kcal = n.total.kcal / r.raciones;
    assert.ok(kcal > 5 && kcal < 2000, `${r.nombre}: ${kcal} kcal por ración`);
  }
});
