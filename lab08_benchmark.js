const { performance } = require('perf_hooks');
const { MinHeapEnergetico } = require('./lab08_min_heap');
const { extraerMenorConsumoLineal } = require('./lab08_planificador_lineal');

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

for (const n of [1000, 5000, 20000]) {
    const lote = generarTareas(n);

    // Planificador lineal O(n) por extracción
    const copiaLineal = lote.map(t => ({ ...t }));
    let compLineal = 0;
    let energiaLineal = 0;
    const tLin0 = performance.now();
    while (copiaLineal.length > 0) {
        compLineal += copiaLineal.length;
        energiaLineal += extraerMenorConsumoLineal(copiaLineal).consumoWh;
    }
    const tLin1 = performance.now();

    // Planificador Min-Heap O(log n) por inserción/extracción
    const heap = new MinHeapEnergetico();
    const t0 = performance.now();
    for (const tarea of lote) {
        heap.insertar(tarea);
    }
    let energiaDespachada = 0;
    while (heap.tamano > 0) {
        energiaDespachada += heap.extraerMinimo().consumoWh;
    }
    const t1 = performance.now();

    console.log(`n=${n} | Lineal: ${(tLin1 - tLin0).toFixed(2)} ms | comparaciones: ${compLineal} | Energia: ${energiaLineal.toFixed(2)} Wh`);
    console.log(`n=${n} | Heap: ${(t1 - t0).toFixed(2)} ms | comparaciones: ${heap.comparaciones}`);
    console.log(`n=${n} | Energia total despachada: ${energiaDespachada.toFixed(2)} Wh`);
}
