// nodo.js — Jerarquía de nodos de la Unidad 3.
// particion() devuelve [hijos que van ANTES del nodo, hijos que van DESPUÉS] en inorden.

class NodoArbol {
    constructor(valor) { this.valor = valor; }
    hijos() { const [antes, despues] = this.particion(); return antes.concat(despues); }
    particion() { throw new Error("particion() debe implementarse en la subclase"); }
    esHoja() { return this.hijos().length === 0; }
}

class NodoBinario extends NodoArbol {
    constructor(valor) {
        super(valor);
        this.izq = null;
        this.der = null;
    }
    particion() { return [this.izq ? [this.izq] : [], this.der ? [this.der] : []]; }
    actualizar() {} // gancho para los nodos que guardan metadatos
}

class NodoAVL extends NodoBinario {
    constructor(valor) {
        super(valor);
        this.altura = 1;
    }
    actualizar() {
        this.altura = 1 + Math.max(this.izq ? this.izq.altura : 0, this.der ? this.der.altura : 0);
    }
}

class NodoNario extends NodoArbol {
    constructor(clave, valor) {
        super(valor);
        this.clave = clave;
        this.padre = null;
        this.descendientes = [];
    }
    // Inorden n-ario (convención): primer hijo, nodo, resto de hijos.
    particion() { return [this.descendientes.slice(0, 1), this.descendientes.slice(1)]; }
}

if (typeof module !== "undefined" && module.exports) {
    module.exports = { NodoArbol, NodoBinario, NodoAVL, NodoNario };
}
