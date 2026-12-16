// abb.js — Árbol binario de búsqueda.
// El comparador debe definir un orden TOTAL: dos valores con cmp === 0 son la misma clave
// (termine los criterios con un campo único, p. ej. id).
if (typeof require === "function") {
    Object.assign(globalThis, require("./nodo.js"), require("./arbol_base.js"));
}

class ArbolBinarioBusqueda extends ArbolBase {
    constructor(cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0)) {
        super();
        this.cmp = cmp;
        this.cantidad = 0;
    }

    crearNodo(valor) { return new NodoBinario(valor); }
    tamano() { return this.cantidad; }

    // false si la clave ya existía.
    insertar(valor) {
        let padre = null, actual = this.raiz, r = 0;
        while (actual) {
            r = this.cmp(valor, actual.valor);
            if (r === 0) return false;
            padre = actual;
            actual = r < 0 ? actual.izq : actual.der;
        }
        const nuevo = this.crearNodo(valor);
        if (!padre) this.raiz = nuevo;
        else if (r < 0) padre.izq = nuevo;
        else padre.der = nuevo;
        this.cantidad++;
        return true;
    }

    buscar(objetivo) {
        let actual = this.raiz, comparaciones = 0;
        while (actual) {
            comparaciones++;
            const r = this.cmp(objetivo, actual.valor);
            if (r === 0) return { encontrado: true, registro: actual.valor, comparaciones };
            actual = r < 0 ? actual.izq : actual.der;
        }
        return { encontrado: false, registro: null, comparaciones };
    }

    eliminar(objetivo) {
        let padre = null, nodo = this.raiz;
        while (nodo) {
            const r = this.cmp(objetivo, nodo.valor);
            if (r === 0) break;
            padre = nodo;
            nodo = r < 0 ? nodo.izq : nodo.der;
        }
        if (!nodo) return false;

        if (nodo.izq && nodo.der) {       // dos hijos: sube el sucesor inorden
            let padreSucesor = nodo, sucesor = nodo.der;
            while (sucesor.izq) { padreSucesor = sucesor; sucesor = sucesor.izq; }
            nodo.valor = sucesor.valor;
            padre = padreSucesor;
            nodo = sucesor;
        }
        const hijo = nodo.izq || nodo.der;
        if (!padre) this.raiz = hijo;
        else if (padre.izq === nodo) padre.izq = hijo;
        else padre.der = hijo;
        this.cantidad--;
        return true;
    }

    // Valores en [min, max], en orden. Poda las ramas fuera del intervalo: O(h + k).
    rango(min, max) {
        const salida = [], pila = [];
        let actual = this.raiz;
        while (actual || pila.length > 0) {
            while (actual) {
                pila.push(actual);
                actual = this.cmp(actual.valor, min) > 0 ? actual.izq : null;
            }
            const nodo = pila.pop();
            if (this.cmp(nodo.valor, max) > 0) break;
            if (this.cmp(nodo.valor, min) >= 0) salida.push(nodo.valor);
            actual = nodo.der;
        }
        return salida;
    }

    // Árbol balanceado en O(n) desde un arreglo ya ordenado (p. ej. la salida de mergeSort).
    static desdeOrdenado(arr, cmp) {
        const arbol = new this(cmp);
        for (let i = 1; i < arr.length; i++) {
            if (arbol.cmp(arr[i - 1], arr[i]) >= 0) {
                throw new RangeError("El arreglo debe estar ordenado y sin claves repetidas");
            }
        }
        const armar = (ini, fin) => {
            if (ini > fin) return null;
            const medio = (ini + fin) >> 1;
            const nodo = arbol.crearNodo(arr[medio]);
            nodo.izq = armar(ini, medio - 1);
            nodo.der = armar(medio + 1, fin);
            nodo.actualizar();
            return nodo;
        };
        arbol.raiz = armar(0, arr.length - 1);
        arbol.cantidad = arr.length;
        return arbol;
    }
}

if (typeof module !== "undefined" && module.exports) {
    module.exports = { ArbolBinarioBusqueda };
}
