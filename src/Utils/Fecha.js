const formatDate = (d) => {
  if (!d) return "";
  if (d instanceof Date) {
    return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
  }
  const [anio, mes, dia] = String(d).split("T")[0].split(" ")[0].split("-");
  return `${Number(dia)}/${Number(mes)}/${anio}`;
};

const formatFechaLocal = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate(),
  ).padStart(2, "0")}`;

export { formatDate, formatFechaLocal };
