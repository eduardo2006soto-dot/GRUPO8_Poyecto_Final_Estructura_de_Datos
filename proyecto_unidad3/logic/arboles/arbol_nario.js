// arbol_nario.js — Árbol con cualquier número de hijos e índice clave -> nodo (acceso O(1)).
if (typeof require === "function") {
    Object.assign(globalThis, require("./nodo.js"), require("./arbol_base.js"));
}

class ArbolNario extends ArbolBase {
    constructor(claveRaiz, valorRaiz = claveRaiz) {
        super();
        this.raiz = new NodoNario(claveRaiz, valorRaiz);
        this.indice = new Map([[claveRaiz, this.raiz]]);
    }

    tamano() { return this.indice.size; }
    nodoDe(clave) { return this.indice.get(clave) || null; }

    agregar(clavePadre, clave, valor = clave) {
        const padre = this.nodoDe(clavePadre);
        if (!padre) throw new RangeError("No existe el padre: " + clavePadre);
        if (this.indice.has(clave)) throw new RangeError("Clave repetida: " + clave);
        const nodo = new NodoNario(clave, valor);
        nodo.padre = padre;
        padre.descendientes.push(nodo);
        this.indice.set(clave, nodo);
        return nodo;
    }

    // Elimina el nodo y todo su subárbol (la raíz no se puede eliminar).
    eliminar(clave) {
        const nodo = this.nodoDe(clave);
        if (!nodo || nodo === this.raiz) return false;
        const hermanos = nodo.padre.descendientes;
        hermanos.splice(hermanos.indexOf(nodo), 1);
        const pendientes = [nodo];
        while (pendientes.length > 0) {
            const n = pendientes.pop();
            this.indice.delete(n.clave);
            for (const h of n.descendientes) pendientes.push(h);
        }
        return true;
    }

    hijosDe(clave) {
        const nodo = this.nodoDe(clave);
        return nodo ? nodo.descendientes.map(h => h.valor) : [];
    }

    // Valores desde la raíz hasta la clave, o null si no existe.
    caminoHasta(clave) {
        let nodo = this.nodoDe(clave);
        if (!nodo) return null;
        const camino = [];
        for (; nodo; nodo = nodo.padre) camino.push(nodo.valor);
        return camino.reverse();
    }
}

if (typeof module !== "undefined" && module.exports) {
    module.exports = { ArbolNario };
}
