import { formatFechaLocal } from "../Utils/Fecha.js";

const RemisionRepository = {
  async AddListAsync(db, remisionesArray) {
    await db.withTransactionAsync(async () => {
      for (const remision of remisionesArray) {
        const header = await db.getFirstAsync(
          "SELECT idRemision FROM Remision WHERE idRemision = ?",
          remision.idRemision,
        );

        if (!header) {
          await db.runAsync(
            "INSERT INTO Remision (idRemision, numcom, codigoVendedor, fechaRemision) VALUES (?, ?, ?, ?)",
            remision.idRemision,
            remision.numcom,
            remision.codigoVendedor,
            remision.fechaRemision,
          );
        }

        for (const detalle of remision.remisionDetalles ?? []) {
          const exists = await db.getFirstAsync(
            "SELECT 1 FROM RemisionDetalle WHERE idRemisionDetalle = ? AND numcom = ? AND codigoModelo = ?",
            detalle.idRemisionDetalle,
            detalle.numcom,
            detalle.codigoModelo,
          );

          if (!exists) {
            await db.runAsync(
              "INSERT INTO RemisionDetalle (idRemisionDetalle, numcom, codigoModelo, cantidad) VALUES (?, ?, ?, ?)",
              detalle.idRemisionDetalle,
              detalle.numcom,
              detalle.codigoModelo,
              detalle.cantidad,
            );
          }
        }
      }
    });
    return remisionesArray.length;
  },

  async GetAllAsync(db) {
    return await db.getAllAsync("SELECT * FROM Remision");
  },

  async GetRemisionesConDetalleByFechas(db, fechaInicio, fechaFin) {
    const inicio = formatFechaLocal(fechaInicio);
    const fin = formatFechaLocal(fechaFin);
    return await db.getAllAsync(
      `SELECT
         r.idRemision,
         r.numcom,
         r.codigoVendedor,
         v.nombre AS Vendedor,
         r.fechaRemision,
         (SELECT COUNT(*) FROM RemisionDetalle rd WHERE rd.numcom = r.numcom) AS totalProductos,
         (SELECT SUM(rd.cantidad) FROM RemisionDetalle rd WHERE rd.numcom = r.numcom) AS totalCantidad
       FROM Remision r
       INNER JOIN Vendedor v ON v.codigoVendedor = r.codigoVendedor
       WHERE substr(r.fechaRemision, 1, 10) >= ? AND substr(r.fechaRemision, 1, 10) <= ?
       ORDER BY r.fechaRemision DESC`,
      inicio,
      fin,
    );
  },

  async GetRemisionDetalleById(db, numcom) {
    return await db.getAllAsync(
      `SELECT
         rd.idRemisionDetalle,
         rd.numcom,
         rd.codigoModelo,
         rd.cantidad,
         m.codigo_vta,
         m.descripcion
       FROM RemisionDetalle rd
       LEFT JOIN Modelo m ON m.codigoModelo = rd.codigoModelo
       WHERE rd.numcom = ?
       ORDER BY rd.idRemisionDetalle`,
      numcom,
    );
  },
};

export { RemisionRepository };
