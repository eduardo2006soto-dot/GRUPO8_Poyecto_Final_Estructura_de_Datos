// lab07_consulta_indexada.js — APE07, Tarea 3
// Consulta en dos pasos: búsqueda binaria sobre el índice (RAM) + UNA lectura posicionada en disco.
// Requiere haber ejecutado antes: node lab07_indice.js
// Ejecutar con: node lab07_consulta_indexada.js

const fs = require('fs');
const { performance } = require('perf_hooks');

const LONGITUD_REGISTRO = 64;
const INTERVALO_INDICE  = 100;
const indice = JSON.parse(fs.readFileSync('catalogo.dat.idx', 'utf8'));

// Búsqueda binaria sobre el índice: devuelve el ancla anterior o igual a la clave
// y cuántas comparaciones hizo.
function anclaPrevia(id) {
    let bajo = 0, alto = indice.length - 1, resultado = 0, comparaciones = 0;
    while (bajo <= alto) {
        const medio = bajo + Math.floor((alto - bajo) / 2);
        comparaciones++;
        if (indice[medio].id <= id) { resultado = medio; bajo = medio + 1; }
        else { alto = medio - 1; }
    }
    return { ancla: indice[resultado], comparaciones };
}

function consultar(fd, id) {
    const { ancla, comparaciones } = anclaPrevia(id);
    const salto = id - ancla.id;              // registros a avanzar desde el ancla
    if (salto < 0 || salto >= INTERVALO_INDICE) return null;
    const posicion = ancla.desplazamiento + salto * LONGITUD_REGISTRO;
    const buffer = Buffer.alloc(LONGITUD_REGISTRO);
    // UN solo acceso dirigido a disco, en lugar de recorrer el archivo
    const leidos = fs.readSync(fd, buffer, 0, LONGITUD_REGISTRO, posicion);
    if (leidos < LONGITUD_REGISTRO) return null;   // id fuera del catálogo
    return { registro: buffer.toString('utf8').trim(), comparaciones };
}

const fd = fs.openSync('catalogo.dat', 'r');
const t0 = performance.now();
for (const id of [1, 54321, 123456, 199999]) {
    const r = consultar(fd, id);
    console.log(`id ${id} -> ${r ? r.registro : null}` + (r ? ` | comparaciones en el indice: ${r.comparaciones}` : ''));
}
const t1 = performance.now();
fs.closeSync(fd);

console.log(`4 consultas en ${(t1 - t0).toFixed(3)} ms, con 1 lectura de disco cada una.`);
