// arbol_base.js — Recorridos comunes. Son iterativos: un árbol degenerado no desborda la pila.
// En el navegador las clases ya son globales (<script>); en Node se cargan con require().
if (typeof require === "function") Object.assign(globalThis, require("./nodo.js"));

class ArbolBase {
    constructor() { this.raiz = null; }

    estaVacio() { return this.raiz === null; }
    preorden() { return this.enProfundidad("pre"); }
    inorden() { return this.enProfundidad("in"); }
    postorden() { return this.enProfundidad("post"); }

    enProfundidad(orden) {
        const salida = [];
        const pila = this.raiz ? [{ nodo: this.raiz, visitar: false }] : [];
        while (pila.length > 0) {
            const { nodo, visitar } = pila.pop();
            if (visitar) { salida.push(nodo.valor); continue; }
            const [antes, despues] = nodo.particion();
            const yo = { nodo, visitar: true };
            const envolver = h => ({ nodo: h, visitar: false });
            let pasos;
            if (orden === "pre") pasos = [yo, ...antes.map(envolver), ...despues.map(envolver)];
            else if (orden === "in") pasos = [...antes.map(envolver), yo, ...despues.map(envolver)];
            else pasos = [...antes.map(envolver), ...despues.map(envolver), yo];
            for (let i = pasos.length - 1; i >= 0; i--) pila.push(pasos[i]);
        }
        return salida;
    }

    // Arreglo de niveles: [[raíz], [nivel 1], ...]
    niveles() {
        const salida = [];
        let actual = this.raiz ? [this.raiz] : [];
        while (actual.length > 0) {
            salida.push(actual.map(n => n.valor));
            const siguiente = [];
            for (const nodo of actual) for (const hijo of nodo.hijos()) siguiente.push(hijo);
            actual = siguiente;
        }
        return salida;
    }

    porNiveles() { return this.niveles().flat(); }
    altura() { return this.niveles().length; }   // vacío = 0, solo raíz = 1
    tamano() { return this.preorden().length; }
}

if (typeof module !== "undefined" && module.exports) {
    module.exports = { ArbolBase };
}
