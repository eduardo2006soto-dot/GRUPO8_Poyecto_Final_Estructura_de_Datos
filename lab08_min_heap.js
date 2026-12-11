// Min-Heap binario sobre arreglo: sin punteros, solo aritmética de índices.
class MinHeapEnergetico {
    constructor() {
        this.datos = [];
        this.comparaciones = 0;
    }

    padre(i)    { return Math.floor((i - 1) / 2); }
    hijoIzq(i)  { return 2 * i + 1; }
    hijoDer(i)  { return 2 * i + 2; }

    get tamano() { return this.datos.length; }

    intercambiar(a, b) {
        const temp = this.datos[a];
        this.datos[a] = this.datos[b];
        this.datos[b] = temp;
    }

    // Verifica que ningún nodo tenga un consumo menor que el de su padre.
    verificarInvariante() {
        for (let i = 1; i < this.datos.length; i++) {
            const p = this.padre(i);
            if (this.datos[i].consumoWh < this.datos[p].consumoWh) {
                return false;
            }
        }
        return true;
    }

    // Flotación (sift-up): sube el nodo hasta restaurar la propiedad de orden. O(log n)
    insertar(tarea) {
        this.datos.push(tarea);
        let i = this.datos.length - 1;
        while (i > 0) {
            this.comparaciones++;
            if (this.datos[i].consumoWh >= this.datos[this.padre(i)].consumoWh) break;
            this.intercambiar(i, this.padre(i));
            i = this.padre(i);
        }
    }

    // Hundimiento (sift-down): baja la raíz hasta restaurar el orden. O(log n)
    extraerMinimo() {
        if (this.datos.length === 0) return null;
        const minimo = this.datos[0];
        const ultimo = this.datos.pop();
        if (this.datos.length > 0) {
            this.datos[0] = ultimo;
            let i = 0;
            while (true) {
                let menor = i;
                const izq = this.hijoIzq(i);
                const der = this.hijoDer(i);
                if (izq < this.datos.length) {
                    this.comparaciones++;
                    if (this.datos[izq].consumoWh < this.datos[menor].consumoWh) menor = izq;
                }
                if (der < this.datos.length) {
                    this.comparaciones++;
                    if (this.datos[der].consumoWh < this.datos[menor].consumoWh) menor = der;
                }
                if (menor === i) break;
                this.intercambiar(i, menor);
                i = menor;
            }
        }
        return minimo;
    }
}

module.exports = { MinHeapEnergetico };
