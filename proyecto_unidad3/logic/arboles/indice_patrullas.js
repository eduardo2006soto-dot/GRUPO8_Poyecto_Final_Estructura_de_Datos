// indice_patrullas.js — Fachada: un AVL (orden y búsqueda) + la jerarquía (agrupación por sector).
if (typeof require === "function") {
    Object.assign(globalThis, require("./avl.js"), require("./jerarquia_operativa.js"));
}

class IndicePatrullas {
    // cmp por defecto: nombre y luego id. Para otros órdenes use crearComparador (registros.js).
    constructor(sectores, patrullas = [], cmp = IndicePatrullas.porNombre) {
        this.orden = new ArbolAVL(cmp);
        this.jerarquia = new JerarquiaOperativa(sectores);
        for (const patrulla of patrullas) this.agregar(patrulla);
    }

    static porNombre(a, b) {
        return a.nombre.localeCompare(b.nombre, "es", { numeric: true }) || (a.id ?? 0) - (b.id ?? 0);
    }

    // false si ya existe. Si el sector no existe lanza error y no modifica nada.
    agregar(patrulla) {
        if (this.orden.buscar(patrulla).encontrado) return false;
        this.jerarquia.agregarPatrulla(patrulla);
        this.orden.insertar(patrulla);
        return true;
    }

    eliminar(objetivo) {
        const { encontrado, registro } = this.orden.buscar(objetivo);
        if (!encontrado) return false;
        this.jerarquia.quitarPatrulla(registro);
        return this.orden.eliminar(registro);
    }

    // Los campos de orden no deben modificarse mientras el registro está indexado.
    buscar(objetivo) { return this.orden.buscar(objetivo); }
    listar() { return this.orden.inorden(); }
    rango(min, max) { return this.orden.rango(min, max); }
    porSector(sector) { return this.jerarquia.patrullasDe(sector); }
    contarPorSector() { return this.jerarquia.contarPorSector(); }
    tamano() { return this.orden.tamano(); }
}

if (typeof module !== "undefined" && module.exports) {
    module.exports = { IndicePatrullas };
}
