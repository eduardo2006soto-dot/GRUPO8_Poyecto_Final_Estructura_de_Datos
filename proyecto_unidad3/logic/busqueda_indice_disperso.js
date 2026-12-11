// busqueda_indice_disperso.js — Consulta indexada con índice DISPERSO (APE07)
//
// Catálogo de registros de LONGITUD FIJA + índice disperso que ancla 1 de cada N registros.
//
//   <ruta>      Datos. Cada registro mide LONGITUD_REGISTRO bytes (termina en "\n"),
//               así que el registro k empieza en el byte k * LONGITUD_REGISTRO.
//   <ruta>.idx  Índice disperso en JSON: [{ id, desplazamiento }, ...], una ancla cada
//               INTERVALO_INDICE registros. Ocupa ~1 % del catálogo y cabe en RAM.
//
// Consulta por id en dos pasos:
//   1. Búsqueda binaria en RAM sobre el índice -> ancla anterior o igual al id.
//   2. Salto aritmético desde el ancla y UNA sola lectura posicionada en disco.
//
// Precondición: los ids son consecutivos (1, 2, 3, ...) y el archivo está ordenado por id.
// Sin esa forma no es válido ni el salto aritmético ni la búsqueda binaria.
//
// Diferencia con busqueda_archivos.js: aquel usa un índice DENSO (10 bytes por registro,
// registros de longitud variable); este usa uno DISPERSO (~0,6 % del archivo) y longitud fija.

const fs = require("fs");

const LONGITUD_REGISTRO = 64;   // bytes por registro
const INTERVALO_INDICE = 100;   // un ancla cada 100 registros
const EXTENSION_INDICE = ".idx";

/** Convierte un registro demo en su línea de LONGITUD_REGISTRO bytes. */
function formatearRegistro(id, destino, pesoKg) {
    const linea = String(id).padStart(10, "0") + "|" +
                  destino.padEnd(30, " ") + "|" +
                  pesoKg.toFixed(2).padStart(10, " ");
    return Buffer.from(linea.padEnd(LONGITUD_REGISTRO - 1, " ") + "\n", "utf8");
}

/** Convierte el texto de un registro en objeto { id, destino, pesoKg }. */
function interpretarRegistro(texto) {
    const [id, destino, peso] = texto.split("|");
    return { id: Number(id), destino: destino.trim(), pesoKg: Number(peso) };
}

/**
 * Genera el catálogo en disco y su índice disperso.
 * @param {string} ruta - Ruta del archivo de datos (el índice será ruta + ".idx").
 * @param {number} cantidad - Número de registros.
 * @returns {{ registros: number, anclas: number, bytesDatos: number, bytesIndice: number }}
 */
function construirCatalogoDisperso(ruta, cantidad) {
    if (typeof ruta !== "string" || ruta.length === 0) {
        throw new TypeError("Se esperaba la ruta del catálogo");
    }
    if (!Number.isInteger(cantidad) || cantidad < 0) {
        throw new RangeError("La cantidad de registros debe ser un entero >= 0");
    }
    const fd = fs.openSync(ruta, "w");
    const indice = [];
    try {
        for (let i = 0; i < cantidad; i++) {
            if (i % INTERVALO_INDICE === 0) {
                indice.push({ id: i + 1, desplazamiento: i * LONGITUD_REGISTRO });
            }
            fs.writeSync(fd, formatearRegistro(i + 1, "ruta_" + (i % 500), (i % 950) + 0.5));
        }
    } finally {
        fs.closeSync(fd);
    }
    fs.writeFileSync(ruta + EXTENSION_INDICE, JSON.stringify(indice));
    return {
        registros: cantidad,
        anclas: indice.length,
        bytesDatos: fs.statSync(ruta).size,
        bytesIndice: fs.statSync(ruta + EXTENSION_INDICE).size
    };
}

/** Abre el catálogo: carga el índice en RAM y deja abierto el descriptor de datos. */
function abrirCatalogoDisperso(ruta) {
    const indice = JSON.parse(fs.readFileSync(ruta + EXTENSION_INDICE, "utf8"));
    const fd = fs.openSync(ruta, "r");
    const total = fs.fstatSync(fd).size / LONGITUD_REGISTRO;
    return { fd, indice, total };
}

function cerrarCatalogoDisperso(catalogo) {
    fs.closeSync(catalogo.fd);
}

// Búsqueda binaria sobre el índice: ancla anterior o igual a la clave.
function anclaPrevia(indice, id) {
    let bajo = 0, alto = indice.length - 1, resultado = 0, comparaciones = 0;
    while (bajo <= alto) {
        const medio = bajo + Math.floor((alto - bajo) / 2);
        comparaciones++;
        if (indice[medio].id <= id) { resultado = medio; bajo = medio + 1; }
        else { alto = medio - 1; }
    }
    return { ancla: indice[resultado], comparaciones };
}

/**
 * Consulta por id: búsqueda binaria en el índice + UNA lectura a disco.
 * @returns {{ encontrado: boolean, registro: object|null,
 *             comparaciones: number, lecturas: number }}
 */
function consultarIndexado(catalogo, id) {
    if (!Number.isInteger(id) || id < 1 || id > catalogo.total || catalogo.indice.length === 0) {
        return { encontrado: false, registro: null, comparaciones: 0, lecturas: 0 };
    }
    const { ancla, comparaciones } = anclaPrevia(catalogo.indice, id);
    const posicion = ancla.desplazamiento + (id - ancla.id) * LONGITUD_REGISTRO;
    const buffer = Buffer.alloc(LONGITUD_REGISTRO);
    fs.readSync(catalogo.fd, buffer, 0, LONGITUD_REGISTRO, posicion);
    return {
        encontrado: true,
        registro: interpretarRegistro(buffer.toString("utf8").trim()),
        comparaciones,
        lecturas: 1
    };
}

/**
 * Línea base: recorre el archivo completo en bloques de 64 KB hasta hallar el id.
 * Cada registro revisado cuenta como una comparación y cada bloque como una lectura.
 */
function consultarSecuencial(catalogo, id) {
    const REGISTROS_POR_BLOQUE = 1024;
    const bloque = Buffer.alloc(REGISTROS_POR_BLOQUE * LONGITUD_REGISTRO);
    let comparaciones = 0, lecturas = 0, posicion = 0;
    for (;;) {
        const leidos = fs.readSync(catalogo.fd, bloque, 0, bloque.length, posicion);
        if (leidos === 0) break;
        lecturas++;
        for (let off = 0; off + LONGITUD_REGISTRO <= leidos; off += LONGITUD_REGISTRO) {
            comparaciones++;
            const texto = bloque.toString("utf8", off, off + LONGITUD_REGISTRO).trim();
            if (Number(texto.slice(0, 10)) === id) {
                return { encontrado: true, registro: interpretarRegistro(texto), comparaciones, lecturas };
            }
        }
        posicion += leidos;
    }
    return { encontrado: false, registro: null, comparaciones, lecturas };
}

module.exports = {
    LONGITUD_REGISTRO,
    INTERVALO_INDICE,
    construirCatalogoDisperso,
    abrirCatalogoDisperso,
    cerrarCatalogoDisperso,
    consultarIndexado,
    consultarSecuencial
};
