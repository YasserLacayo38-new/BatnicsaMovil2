const formatMoney = (value) => {
  const numero = Number.isFinite(value) ? value : 0;
  let numeroRedondeado = numero.toFixed(2);
  new Intl.NumberFormat("en-IN").format(numeroRedondeado);
  return `C$ ${new Intl.NumberFormat("en-IN").format(numeroRedondeado)}`;
};

export { formatMoney };
