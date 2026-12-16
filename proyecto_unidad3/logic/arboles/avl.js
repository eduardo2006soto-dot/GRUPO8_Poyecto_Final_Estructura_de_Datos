// avl.js — ABB autobalanceado: |factor de balance| <= 1, por lo que la altura es O(log n).
if (typeof require === "function") {
    Object.assign(globalThis, require("./nodo.js"), require("./abb.js"));
}

class ArbolAVL extends ArbolBinarioBusqueda {
    crearNodo(valor) { return new NodoAVL(valor); }
    alturaDe(nodo) { return nodo ? nodo.altura : 0; }
    altura() { return this.alturaDe(this.raiz); }
    factorBalance(nodo) { return nodo ? this.alturaDe(nodo.izq) - this.alturaDe(nodo.der) : 0; }

    rotarDerecha(y) {
        const x = y.izq;
        y.izq = x.der;
        x.der = y;
        y.actualizar();
        x.actualizar();
        return x;
    }

    rotarIzquierda(x) {
        const y = x.der;
        x.der = y.izq;
        y.izq = x;
        x.actualizar();
        y.actualizar();
        return y;
    }

    balancear(nodo) {
        nodo.actualizar();
        const fb = this.factorBalance(nodo);
        if (fb > 1) {
            if (this.factorBalance(nodo.izq) < 0) nodo.izq = this.rotarIzquierda(nodo.izq); // LR
            return this.rotarDerecha(nodo);                                                // LL
        }
        if (fb < -1) {
            if (this.factorBalance(nodo.der) > 0) nodo.der = this.rotarDerecha(nodo.der);   // RL
            return this.rotarIzquierda(nodo);                                               // RR
        }
        return nodo;
    }

    insertar(valor) {
        const antes = this.cantidad;
        const bajar = nodo => {
            if (!nodo) { this.cantidad++; return this.crearNodo(valor); }
            const r = this.cmp(valor, nodo.valor);
            if (r === 0) return nodo;
            if (r < 0) nodo.izq = bajar(nodo.izq);
            else nodo.der = bajar(nodo.der);
            return this.balancear(nodo);
        };
        this.raiz = bajar(this.raiz);
        return this.cantidad > antes;
    }

    eliminar(objetivo) {
        const antes = this.cantidad;
        const quitar = (nodo, clave) => {
            if (!nodo) return null;
            const r = this.cmp(clave, nodo.valor);
            if (r < 0) nodo.izq = quitar(nodo.izq, clave);
            else if (r > 0) nodo.der = quitar(nodo.der, clave);
            else if (!nodo.izq || !nodo.der) {
                this.cantidad--;
                return nodo.izq || nodo.der;
            } else {
                let sucesor = nodo.der;
                while (sucesor.izq) sucesor = sucesor.izq;
                nodo.valor = sucesor.valor;
                nodo.der = quitar(nodo.der, sucesor.valor);
            }
            return this.balancear(nodo);
        };
        this.raiz = quitar(this.raiz, objetivo);
        return this.cantidad < antes;
    }
}

if (typeof module !== "undefined" && module.exports) {
    module.exports = { ArbolAVL };
}
