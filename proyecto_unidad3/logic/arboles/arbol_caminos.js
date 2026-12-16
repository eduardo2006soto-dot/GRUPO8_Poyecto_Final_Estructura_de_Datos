// arbol_caminos.js — Árbol de caminos mínimos a partir del `previos` de ejecutarDijkstra.
// Use un Dijkstra SIN destino: con parada anticipada, `previos` puede no ser definitivo.
if (typeof require === "function") Object.assign(globalThis, require("./arbol_nario.js"));

class ArbolCaminosMinimos extends ArbolNario {
    constructor(previos, inicio) {
        if (!previos.has(inicio)) throw new RangeError("El inicio no está en previos: " + inicio);
        super(inicio);

        const hijos = new Map();
        for (const [id, previo] of previos) {
            if (previo === null || id === inicio) continue;
            if (!hijos.has(previo)) hijos.set(previo, []);
            hijos.get(previo).push(id);
        }
        const cola = [inicio];
        for (let i = 0; i < cola.length; i++) {
            for (const id of hijos.get(cola[i]) || []) {
                this.agregar(cola[i], id);
                cola.push(id);
            }
        }
    }

    // Mismo resultado que reconstruirRuta(previos, inicio, destino).
    rutaDesdeRaiz(destino) { return this.caminoHasta(destino); }

    // Sentido unidad -> banco cuando la raíz es el nodo del banco.
    rutaHaciaRaiz(origen) {
        const camino = this.caminoHasta(origen);
        return camino && camino.reverse();
    }
}

if (typeof module !== "undefined" && module.exports) {
    module.exports = { ArbolCaminosMinimos };
}
