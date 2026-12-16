// benchmark_arboles.js — Cifras comparativas. Ejecutar: npm run benchmark:arboles
const dir = "./proyecto_unidad3/logic/";
const { ArbolBinarioBusqueda } = require(dir + "arboles/abb.js");
const { ArbolAVL } = require(dir + "arboles/avl.js");
const { busquedaBinaria } = require(dir + "busqueda_binaria.js");
const { busquedaSecuencial } = require(dir + "busqueda_secuencial.js");

const cmp = (a, b) => a - b;
const CONSULTAS = 1000;

function medir(fn) {
    const inicio = performance.now();
    fn();
    return +(performance.now() - inicio).toFixed(2);
}

const filas = [];
for (const n of [1000, 10000, 100000]) {
    const ordenados = Array.from({ length: n }, (_, i) => i);
    const mezclados = ordenados.slice();
    let s = 1;
    for (let i = n - 1; i > 0; i--) {                 // Fisher-Yates con semilla
        s = (s * 16807) % 2147483647;
        const j = s % (i + 1);
        [mezclados[i], mezclados[j]] = [mezclados[j], mezclados[i]];
    }
    // Claves repartidas por todo el rango (no dependen del orden de inserción).
    const consultas = Array.from({ length: CONSULTAS }, (_, i) => Math.floor(i * n / CONSULTAS));

    const abb = new ArbolBinarioBusqueda(cmp);
    const avl = new ArbolAVL(cmp);
    const insABB = medir(() => mezclados.forEach(v => abb.insertar(v)));
    const insAVL = medir(() => mezclados.forEach(v => avl.insertar(v)));

    const casos = [
        ["ABB (aleatorio)", q => abb.buscar(q), abb.altura(), insABB],
        ["AVL", q => avl.buscar(q), avl.altura(), insAVL],
        ["Búsqueda binaria", q => busquedaBinaria(ordenados, q, cmp), "-", "-"],
        ["Búsqueda secuencial", q => busquedaSecuencial(ordenados, q, cmp), "-", "-"]
    ];
    for (const [estructura, buscar, altura, insercionMs] of casos) {
        let comparaciones = 0;
        const ms = medir(() => consultas.forEach(q => { comparaciones += buscar(q).comparaciones; }));
        filas.push({ n, estructura, altura, insercionMs, "1000 búsquedas ms": ms,
            "comparaciones prom.": +(comparaciones / CONSULTAS).toFixed(1) });
    }
}
console.table(filas);

// Peor caso: datos que llegan ordenados (el ABB se vuelve una lista).
for (const Clase of [ArbolBinarioBusqueda, ArbolAVL]) {
    const arbol = new Clase(cmp);
    const ms = medir(() => { for (let i = 0; i < 10000; i++) arbol.insertar(i); });
    console.log(`${Clase.name} con 10000 datos ordenados: altura ${arbol.altura()}, ${ms} ms`);
}
