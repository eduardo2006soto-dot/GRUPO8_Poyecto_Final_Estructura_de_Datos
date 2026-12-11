// lab07_indice.js — APE07, Tarea 2
// Catálogo de registros de longitud fija + índice disperso (1 ancla cada INTERVALO_INDICE registros).
// El registro k empieza en el byte k * LONGITUD_REGISTRO, sin leer los anteriores.
// Ejecutar con: node lab07_indice.js

const fs = require('fs');

const LONGITUD_REGISTRO = 64;   // bytes por registro, longitud fija
const INTERVALO_INDICE  = 100;  // un ancla cada 100 registros: índice disperso

function formatearRegistro(id, destino, pesoKg) {
    const linea = String(id).padStart(10, '0') + '|' +
                  destino.padEnd(30, ' ')      + '|' +
                  pesoKg.toFixed(2).padStart(10, ' ');
    return Buffer.from(linea.padEnd(LONGITUD_REGISTRO - 1, ' ') + '\n', 'utf8');
}

function construirCatalogo(ruta, cantidad) {
    const fd = fs.openSync(ruta, 'w');
    const indiceDisperso = [];
    for (let i = 0; i < cantidad; i++) {
        const id = i + 1;
        // El ancla guarda la clave y el byte exacto donde empieza ese registro
        if (i % INTERVALO_INDICE === 0) {
            indiceDisperso.push({ id: id, desplazamiento: i * LONGITUD_REGISTRO });
        }
        fs.writeSync(fd, formatearRegistro(id, 'ruta_' + (i % 500), (i % 950) + 0.5));
    }
    fs.closeSync(fd);
    fs.writeFileSync(ruta + '.idx', JSON.stringify(indiceDisperso));
    return indiceDisperso.length;
}

const anclas = construirCatalogo('catalogo.dat', 200000);
console.log(`Catalogo escrito: 200000 registros de ${LONGITUD_REGISTRO} bytes.`);
console.log(`Anclas en el indice disperso: ${anclas} (1 de cada ${INTERVALO_INDICE}).`);

// Comparación de tamaños (paso 3 de la guía)
const bytesCatalogo = fs.statSync('catalogo.dat').size;
const bytesIndice = fs.statSync('catalogo.dat.idx').size;
console.log(`catalogo.dat     : ${bytesCatalogo} bytes`);
console.log(`catalogo.dat.idx : ${bytesIndice} bytes (${(bytesIndice / bytesCatalogo * 100).toFixed(2)} % del catalogo)`);
