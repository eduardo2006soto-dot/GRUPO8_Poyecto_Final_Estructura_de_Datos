// lab07_medicion.js — APE07: mide el ahorro para llenar Cuadro_Comparativo_Rendimiento_U2
// Compara, sobre el mismo catálogo en disco, la consulta secuencial (recorre el archivo)
// con la consulta indexada (índice disperso + 1 lectura). Ejecutar: node lab07_medicion.js

const fs = require('fs');
const os = require('os');
const path = require('path');
const { performance } = require('perf_hooks');
const d = require('./proyecto_unidad3/logic/busqueda_indice_disperso.js');

const VOLUMENES = [10000, 100000, 1000000];
const REPETICIONES = 20;

const carpeta = fs.mkdtempSync(path.join(os.tmpdir(), 'lab07-'));
console.log('| Registros | Método | Comparaciones | Lecturas a disco | Tiempo medio (ms) |');
console.log('| ---: | --- | ---: | ---: | ---: |');
for (const n of VOLUMENES) {
    const ruta = path.join(carpeta, 'catalogo_' + n + '.dat');
    d.construirCatalogoDisperso(ruta, n);
    const cat = d.abrirCatalogoDisperso(ruta);
    const id = n;                       // peor caso para la secuencial: el último registro
    for (const [nombre, f] of [['Secuencial', d.consultarSecuencial], ['Indexada (índice disperso)', d.consultarIndexado]]) {
        f(cat, id);                     // calentamiento
        const t0 = performance.now();
        let r;
        for (let i = 0; i < REPETICIONES; i++) r = f(cat, id);
        const ms = (performance.now() - t0) / REPETICIONES;
        console.log(`| ${n.toLocaleString('es-EC')} | ${nombre} | ${r.comparaciones.toLocaleString('es-EC')} | ${r.lecturas.toLocaleString('es-EC')} | ${ms.toFixed(4)} |`);
    }
    d.cerrarCatalogoDisperso(cat);
}
fs.rmSync(carpeta, { recursive: true, force: true });
