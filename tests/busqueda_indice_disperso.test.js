// tests/busqueda_indice_disperso.test.js — Pruebas del índice disperso (APE07)
// Ejecutar con: node --test

const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const os = require("os");
const path = require("path");

const {
    LONGITUD_REGISTRO,
    INTERVALO_INDICE,
    construirCatalogoDisperso,
    abrirCatalogoDisperso,
    cerrarCatalogoDisperso,
    consultarIndexado,
    consultarSecuencial
} = require("../proyecto_unidad3/logic/busqueda_indice_disperso.js");

const CANTIDAD = 1050; // no múltiplo del intervalo: la última ancla queda con pocos registros

function conCatalogo(prueba) {
    const carpeta = fs.mkdtempSync(path.join(os.tmpdir(), "disperso-"));
    const ruta = path.join(carpeta, "catalogo.dat");
    try {
        const info = construirCatalogoDisperso(ruta, CANTIDAD);
        const catalogo = abrirCatalogoDisperso(ruta);
        try { prueba(catalogo, info); } finally { cerrarCatalogoDisperso(catalogo); }
    } finally {
        fs.rmSync(carpeta, { recursive: true, force: true });
    }
}

test("el índice disperso ancla 1 de cada INTERVALO_INDICE registros", () => {
    conCatalogo((catalogo, info) => {
        assert.strictEqual(info.bytesDatos, CANTIDAD * LONGITUD_REGISTRO);
        assert.strictEqual(info.anclas, Math.ceil(CANTIDAD / INTERVALO_INDICE));
        assert.ok(info.bytesIndice < info.bytesDatos * 0.02);
    });
});

test("consultarIndexado encuentra todos los ids con una sola lectura", () => {
    conCatalogo((catalogo) => {
        for (let id = 1; id <= CANTIDAD; id++) {
            const r = consultarIndexado(catalogo, id);
            assert.strictEqual(r.encontrado, true);
            assert.strictEqual(r.registro.id, id);
            assert.strictEqual(r.registro.destino, "ruta_" + ((id - 1) % 500));
            assert.strictEqual(r.lecturas, 1);
        }
    });
});

test("consultarIndexado y consultarSecuencial devuelven el mismo registro", () => {
    conCatalogo((catalogo) => {
        for (const id of [1, 100, 101, 500, 1049, 1050]) {
            assert.deepStrictEqual(consultarIndexado(catalogo, id).registro,
                                   consultarSecuencial(catalogo, id).registro);
        }
    });
});

test("ids fuera del catálogo no se encuentran y no leen disco", () => {
    conCatalogo((catalogo) => {
        for (const id of [0, -5, CANTIDAD + 1, 1.5, NaN]) {
            const r = consultarIndexado(catalogo, id);
            assert.strictEqual(r.encontrado, false);
            assert.strictEqual(r.lecturas, 0);
        }
        assert.strictEqual(consultarSecuencial(catalogo, CANTIDAD + 1).encontrado, false);
    });
});

test("el índice cuesta O(log n) comparaciones y la secuencial O(n)", () => {
    conCatalogo((catalogo) => {
        const idx = consultarIndexado(catalogo, CANTIDAD);
        const sec = consultarSecuencial(catalogo, CANTIDAD);
        assert.ok(idx.comparaciones <= Math.ceil(Math.log2(catalogo.indice.length + 1)));
        assert.strictEqual(sec.comparaciones, CANTIDAD);
    });
});
