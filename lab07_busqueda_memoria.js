// lab07_busqueda_memoria.js — APE07, Tarea 1
// Búsqueda secuencial O(n) frente a búsqueda binaria O(log n) sobre un arreglo en memoria.
// Ejecutar con: node lab07_busqueda_memoria.js

const { performance } = require('perf_hooks');

// Genera el catálogo YA ORDENADO por id (precondición de la búsqueda binaria).
function generarCatalogo(cantidad) {
    const catalogo = [];
    for (let i = 0; i < cantidad; i++) {
        catalogo.push({ id: i + 1, destino: 'ruta_' + ((i * 7919) % 500) });
    }
    return catalogo;
}

// Búsqueda secuencial: no exige orden previo. O(n)
function buscarSecuencial(catalogo, id) {
    let comparaciones = 0;
    for (let i = 0; i < catalogo.length; i++) {
        comparaciones++;
        if (catalogo[i].id === id) return { indice: i, comparaciones };
    }
    return { indice: -1, comparaciones };
}

// Búsqueda binaria: EXIGE que el arreglo esté ordenado por la clave. O(log n)
function buscarBinaria(catalogo, id) {
    let bajo = 0, alto = catalogo.length - 1, comparaciones = 0;
    while (bajo <= alto) {
        const medio = bajo + Math.floor((alto - bajo) / 2);
        comparaciones++;
        if (catalogo[medio].id === id) return { indice: medio, comparaciones };
        if (catalogo[medio].id < id) bajo = medio + 1;
        else alto = medio - 1;
    }
    return { indice: -1, comparaciones };
}

const catalogo = generarCatalogo(1000000);
const clave = 999999;

let t0 = performance.now();
const r1 = buscarSecuencial(catalogo, clave);
let t1 = performance.now();
console.log(`Secuencial | comparaciones: ${r1.comparaciones} | ${(t1 - t0).toFixed(3)} ms`);

t0 = performance.now();
const r2 = buscarBinaria(catalogo, clave);
t1 = performance.now();
console.log(`Binaria    | comparaciones: ${r2.comparaciones} | ${(t1 - t0).toFixed(3)} ms`);
