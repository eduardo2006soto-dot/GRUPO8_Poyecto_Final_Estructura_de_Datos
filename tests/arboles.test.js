// tests/arboles.test.js — Ejecutar con: node --test tests/arboles.test.js
const test = require("node:test");
const assert = require("node:assert");

const dir = "../proyecto_unidad3/logic/";
const { ArbolBinarioBusqueda } = require(dir + "arboles/abb.js");
const { ArbolAVL } = require(dir + "arboles/avl.js");
const { ArbolNario } = require(dir + "arboles/arbol_nario.js");
const { ArbolCaminosMinimos } = require(dir + "arboles/arbol_caminos.js");
const { IndicePatrullas } = require(dir + "arboles/indice_patrullas.js");
const { mergeSort } = require(dir + "mergesort.js");
const { busquedaBinaria } = require(dir + "busqueda_binaria.js");
const { crearComparador, generarRegistros } = require(dir + "registros.js");
const { sectoresPatrullaje } = require(dir + "sectores.js");
const { construirRedVial, ejecutarDijkstra, reconstruirRuta } = require(dir + "grafo.js");

const numerico = (a, b) => a - b;
const cmp = crearComparador([{ campo: "sector" }, { campo: "distanciaMetros" }, { campo: "id" }]);

// Generador con semilla: datos repetibles.
function semilla(s) {
    return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

function crear(Clase, valores) {
    const arbol = new Clase(numerico);
    valores.forEach(v => arbol.insertar(v));
    return arbol;
}

// Comprueba alturas guardadas y factor de balance en todos los nodos; devuelve la altura.
function verificarAVL(nodo) {
    if (!nodo) return 0;
    const izq = verificarAVL(nodo.izq);
    const der = verificarAVL(nodo.der);
    assert.ok(Math.abs(izq - der) <= 1, "nodo desbalanceado: " + JSON.stringify(nodo.valor));
    assert.strictEqual(nodo.altura, 1 + Math.max(izq, der));
    return nodo.altura;
}

test("recorridos del ABB", () => {
    const a = crear(ArbolBinarioBusqueda, [50, 30, 70, 20, 40, 60, 80]);
    assert.deepStrictEqual(a.preorden(), [50, 30, 20, 40, 70, 60, 80]);
    assert.deepStrictEqual(a.inorden(), [20, 30, 40, 50, 60, 70, 80]);
    assert.deepStrictEqual(a.postorden(), [20, 40, 30, 60, 80, 70, 50]);
    assert.deepStrictEqual(a.porNiveles(), [50, 30, 70, 20, 40, 60, 80]);
});

test("recorridos del árbol n-ario", () => {
    const a = new ArbolNario("A");
    ["B", "C", "D"].forEach(h => a.agregar("A", h));
    a.agregar("B", "E");
    assert.deepStrictEqual(a.preorden(), ["A", "B", "E", "C", "D"]);
    assert.deepStrictEqual(a.inorden(), ["E", "B", "A", "C", "D"]);
    assert.deepStrictEqual(a.postorden(), ["E", "B", "C", "D", "A"]);
    assert.deepStrictEqual(a.porNiveles(), ["A", "B", "C", "D", "E"]);
    a.eliminar("B");
    assert.strictEqual(a.tamano(), 3);
});

test("árbol vacío, duplicados y eliminación inexistente", () => {
    for (const Clase of [ArbolBinarioBusqueda, ArbolAVL]) {
        const a = new Clase(numerico);
        assert.deepStrictEqual(a.inorden(), []);
        assert.strictEqual(a.altura(), 0);
        assert.strictEqual(a.eliminar(1), false);
        assert.strictEqual(a.insertar(1), true);
        assert.strictEqual(a.insertar(1), false);
        assert.strictEqual(a.tamano(), 1);
    }
});

test("AVL: las cuatro rotaciones", () => {
    for (const caso of [[3, 2, 1], [1, 2, 3], [3, 1, 2], [1, 3, 2]]) {
        const a = crear(ArbolAVL, caso);
        assert.deepStrictEqual(a.preorden(), [2, 1, 3]);
    }
});

test("AVL: sigue balanceado con datos ordenados y al eliminar", () => {
    const valores = Array.from({ length: 1023 }, (_, i) => i);
    const a = crear(ArbolAVL, valores);
    assert.strictEqual(a.altura(), 10);
    valores.filter(v => v % 3 !== 0).forEach(v => {
        assert.strictEqual(a.eliminar(v), true);
        verificarAVL(a.raiz);
    });
    assert.deepStrictEqual(a.inorden(), valores.filter(v => v % 3 === 0));
});

test("ABB degenerado no desborda la pila", () => {
    const a = crear(ArbolBinarioBusqueda, Array.from({ length: 20000 }, (_, i) => i));
    assert.strictEqual(a.altura(), 20000);
    assert.strictEqual(a.inorden().length, 20000);
});

test("rango y eliminar", () => {
    for (const Clase of [ArbolBinarioBusqueda, ArbolAVL]) {
        const a = crear(Clase, [50, 30, 70, 20, 40, 60, 80]);
        assert.deepStrictEqual(a.rango(30, 60), [30, 40, 50, 60]);
        assert.deepStrictEqual(a.rango(81, 90), []);
        a.eliminar(50);
        assert.deepStrictEqual(a.inorden(), [20, 30, 40, 60, 70, 80]);
    }
});

test("inorden coincide con mergeSort", () => {
    const registros = generarRegistros(2000, semilla(8));
    const ordenados = mergeSort(registros, cmp);
    for (const Clase of [ArbolBinarioBusqueda, ArbolAVL]) {
        const a = new Clase(cmp);
        registros.forEach(r => a.insertar(r));
        assert.deepStrictEqual(a.inorden(), ordenados);
    }
    const balanceado = ArbolAVL.desdeOrdenado(ordenados, cmp);
    verificarAVL(balanceado.raiz);
    assert.deepStrictEqual(balanceado.inorden(), ordenados);
    assert.throws(() => ArbolAVL.desdeOrdenado([2, 1], numerico), RangeError);
});

test("buscar coincide con busquedaBinaria", () => {
    const registros = generarRegistros(1000, semilla(3));
    const ordenados = mergeSort(registros, cmp);
    const a = ArbolAVL.desdeOrdenado(ordenados, cmp);
    const ausente = { sector: "Estadio", distanciaMetros: 100, id: -1 };
    for (const objetivo of [...registros, ausente]) {
        const esperado = busquedaBinaria(ordenados, objetivo, cmp);
        const obtenido = a.buscar(objetivo);
        assert.strictEqual(obtenido.encontrado, esperado.encontrado);
        assert.strictEqual(obtenido.registro, esperado.registro);
        assert.ok(obtenido.comparaciones <= a.altura());
    }
});

test("IndicePatrullas: orden, sectores y disponibilidad", () => {
    const escuadron = sectoresPatrullaje.map(s => ({ nombre: s.nombre, estado: "patrullando" }));
    const indice = new IndicePatrullas(sectoresPatrullaje, escuadron);
    assert.strictEqual(indice.tamano(), sectoresPatrullaje.length);
    assert.strictEqual(indice.agregar(escuadron[0]), false);
    assert.strictEqual(indice.porSector("Estadio").length, 1);

    escuadron.find(p => p.nombre === "Estadio").estado = "emergencia";
    assert.deepStrictEqual(indice.contarPorSector().get("Estadio"), { total: 1, disponibles: 0 });

    assert.strictEqual(indice.eliminar({ nombre: "Estadio" }), true);
    assert.strictEqual(indice.porSector("Estadio").length, 0);
    assert.throws(() => indice.agregar({ nombre: "No existe" }), RangeError);
    assert.strictEqual(indice.tamano(), sectoresPatrullaje.length - 1);
});

test("árbol de caminos coincide con reconstruirRuta", () => {
    const red = construirRedVial(sectoresPatrullaje);
    const inicio = red.nodos.keys().next().value;
    const { previos } = ejecutarDijkstra(red, inicio);
    const arbol = new ArbolCaminosMinimos(previos, inicio);
    assert.strictEqual(arbol.tamano(), red.nodos.size);
    for (const id of red.nodos.keys()) {
        assert.deepStrictEqual(arbol.rutaDesdeRaiz(id), reconstruirRuta(previos, inicio, id));
    }
});
