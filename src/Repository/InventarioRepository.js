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
            "UPDATE Inventario SET cantidadActual = ?, cantidadInicial = ? WHERE codigoModelo = ? AND codigoVendedor = ?",
            item.cantidadActual,
            item.cantidadInicial ?? 0,
            item.codigoModelo,
            item.codigoVendedor,
          );
        } else {
          await db.runAsync(
            "INSERT INTO Inventario (codigoModelo, codigoVendedor, cantidadActual, cantidadInicial) VALUES (?, ?, ?, ?)",
            item.codigoModelo,
            item.codigoVendedor,
            item.cantidadActual,
            item.cantidadInicial ?? 0,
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
        i.cantidadInicial,
        m.codigo_vta,
        m.descripcion,
        m.precioVenta * COALESCE(
          CAST((SELECT valor FROM Constantes WHERE codigoConstante = 'TC' AND activo = 1 LIMIT 1) AS REAL),
          1
        ) AS precioVenta,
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
