const InventarioRepository = {
  async AddListAsync(db, inventarioArray) {
    await db.withTransactionAsync(async () => {
      for (const item of inventarioArray) {
        const exists = await db.getFirstAsync(
          "SELECT idInventario FROM Inventario WHERE codigoModelo = ? AND codigoVendedor = ?",
          item.codigoModelo,
          item.codigoVendedor,
        );

        if (exists) {
          await db.runAsync(
            "UPDATE Inventario SET cantidadActual = ? WHERE codigoModelo = ? AND codigoVendedor = ?",
            item.cantidadActual,
            item.codigoModelo,
            item.codigoVendedor,
          );
        } else {
          await db.runAsync(
            "INSERT INTO Inventario (codigoModelo, codigoVendedor, cantidadActual) VALUES (?, ?, ?)",
            item.codigoModelo,
            item.codigoVendedor,
            item.cantidadActual,
          );
        }
      }
    });

    return inventarioArray.length;
  },

  async GetInventarioConDetalleAsync(db, filtro) {
    return await db.getAllAsync(`
      SELECT
        i.codigoModelo,
        i.cantidadActual AS cantidad,
        m.codigo_vta,
        m.descripcion,
        m.precioVenta,
        l.codigoLinea,
        l.descripcion AS descripcionLinea,
        COALESCE(
          (SELECT SUM(pd.cantidad) FROM ProformaDetalle pd
           INNER JOIN Proforma p ON p.idProforma = pd.idProforma
           WHERE pd.codigoModelo = i.codigoModelo AND pd.valida = 1 AND p.valida = 1 AND p.sincronizada = 0),
          0
        ) AS vendidos
      FROM Inventario i
      INNER JOIN Modelo m ON m.codigoModelo = i.codigoModelo
      INNER JOIN Linea l ON m.codigoLinea = l.codigoLinea
      ${filtro}
      ORDER BY m.codigo_vta
    `);
  },
};

export { InventarioRepository };
