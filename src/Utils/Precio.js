const calcularPrecio = (porcentajePrecio, Precio, tasaCambio = 1) => {
  const descuento = 1 - (Number(porcentajePrecio) || 0) / 100;
  const tasa = Number(tasaCambio);
  const tasaValida = Number.isFinite(tasa) && tasa > 0 ? tasa : 1;
  const FactorRaro = (Precio * descuento).toFixed(2);
  return Number(FactorRaro * tasaValida);
};

export { calcularPrecio };
