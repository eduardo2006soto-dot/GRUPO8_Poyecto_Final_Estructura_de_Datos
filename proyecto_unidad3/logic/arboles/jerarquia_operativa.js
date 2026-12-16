// jerarquia_operativa.js — ECU-911 -> Sector -> Patrulla.
// Guarda referencias a las patrullas de `escuadron`: un cambio de estado se ve sin reconstruir.
if (typeof require === "function") Object.assign(globalThis, require("./arbol_nario.js"));

class JerarquiaOperativa extends ArbolNario {
    constructor(sectores, patrullas = []) {
        super("central", { nombre: "ECU-911 Loja" });
        for (const sector of sectores) this.agregar("central", "sector:" + sector.nombre, sector);
        for (const patrulla of patrullas) this.agregarPatrulla(patrulla);
    }

    // En `escuadron` el nombre de la patrulla ES el sector; los registros traen `sector` e `id`.
    clavePatrulla(patrulla) { return "patrulla:" + (patrulla.id ?? patrulla.nombre); }

    agregarPatrulla(patrulla) {
        const sector = patrulla.sector ?? patrulla.nombre;
        return this.agregar("sector:" + sector, this.clavePatrulla(patrulla), patrulla);
    }

    quitarPatrulla(patrulla) { return this.eliminar(this.clavePatrulla(patrulla)); }
    patrullasDe(sector) { return this.hijosDe("sector:" + sector); }

    // Map sector -> { total, disponibles }
    contarPorSector() {
        const conteo = new Map();
        for (const nodo of this.raiz.descendientes) {
            const patrullas = nodo.descendientes.map(h => h.valor);
            conteo.set(nodo.valor.nombre, {
                total: patrullas.length,
                disponibles: patrullas.filter(p => p.estado === "patrullando").length
            });
        }
        return conteo;
    }
}

if (typeof module !== "undefined" && module.exports) {
    module.exports = { JerarquiaOperativa };
}
