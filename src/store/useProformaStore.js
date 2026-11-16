import { create } from "zustand";

const crearProformaInicial = (nuevoNumero) => ({
  tipoCompraId: "1",
  numeroProforma: nuevoNumero ?? 0,
  fecha: new Date(),
  clienteId: "",
  vendedorId: "",
  ivaId: "1",
  tipoPrecioId: "",
  porcentajePrecio: 0,
  observacion: "",
});

const useProformaStore = create((set) => ({
  proforma: crearProformaInicial(),
  baterias: [],
  garantias: [],

  setProforma: (valueOrFn) =>
    set((state) => ({
      proforma:
        typeof valueOrFn === "function"
          ? valueOrFn(state.proforma)
          : valueOrFn,
    })),
  setBaterias: (valueOrFn) =>
    set((state) => ({
      baterias:
        typeof valueOrFn === "function"
          ? valueOrFn(state.baterias)
          : valueOrFn,
    })),
  setGarantias: (valueOrFn) =>
    set((state) => ({
      garantias:
        typeof valueOrFn === "function"
          ? valueOrFn(state.garantias)
          : valueOrFn,
    })),
  eliminarProducto: (codigoModelo) =>
    set((state) => ({
      baterias: state.baterias.filter(
        (item) => item.codigoModelo !== codigoModelo,
      ),
      garantias: state.garantias.filter(
        (item) => item.codigoModelo !== codigoModelo,
      ),
    })),
  resetBorrador: (nuevoNumero) =>
    set({
      proforma: crearProformaInicial(nuevoNumero),
      baterias: [],
      garantias: [],
    }),
}));

export default useProformaStore;
