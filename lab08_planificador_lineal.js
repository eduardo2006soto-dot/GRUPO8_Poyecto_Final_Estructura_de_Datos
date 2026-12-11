const { performance } = require('perf_hooks');

// Cada tarea declara su consumo energético estimado en vatios-hora (Wh).
function generarTareas(cantidad) {
    const tareas = [];
    for (let i = 0; i < cantidad; i++) {
        tareas.push({
            id: `T-${i}`,
            proceso: 'lote_de_computo',
            consumoWh: Math.round(Math.random() * 10000) / 100
        });
    }
    return tareas;
}

// Planificador ingenuo: recorre TODO el arreglo para hallar el mínimo. O(n)
function extraerMenorConsumoLineal(tareas) {
    let indiceMin = 0;
    for (let i = 1; i < tareas.length; i++) {
        if (tareas[i].consumoWh < tareas[indiceMin].consumoWh) {
            indiceMin = i;
        }
    }
    return tareas.splice(indiceMin, 1)[0]; // splice también cuesta O(n)
}

if (require.main === module) {
    const tareas = generarTareas(20000);
    let comparaciones = 0;
    const inicio = performance.now();
    while (tareas.length > 0) {
        comparaciones += tareas.length;
        extraerMenorConsumoLineal(tareas);
    }
    const fin = performance.now();
    console.log(`[Lineal] Despacho completo en ${(fin - inicio).toFixed(2)} ms`);
    console.log(`[Lineal] Comparaciones acumuladas: ${comparaciones}`);
}

module.exports = { generarTareas, extraerMenorConsumoLineal };
