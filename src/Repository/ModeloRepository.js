const ModeloRepository = {
  async AddListAsync(db, modelosArray) {
    if (!modelosArray?.length) return 0;

    await db.withTransactionAsync(async () => {
      for (const item of modelosArray) {
        await db.runAsync(
          `INSERT INTO Modelo (codigoModelo, codigo_vta, codigoLinea, descripcion, precioVenta, tipoBateria)
           VALUES (?, ?, ?, ?, ?, ?)
           ON CONFLICT(codigoModelo) DO UPDATE SET
             codigo_vta = excluded.codigo_vta,
             codigoLinea = excluded.codigoLinea,
             descripcion = excluded.descripcion,
             tipoBateria = excluded.tipoBateria`,
          item.codigoModelo,
          item.codigoVta,
          item.codigoLinea,
          item.descripcion,
          item.precioVenta,
          item.tipoBateria,
        );
      }
    });

    return modelosArray.length;
  },

  async GetAllAsync(db) {
    return await db.getAllAsync("SELECT * FROM Modelo ");
  },

  async GetAllWithLinea(db, filtro = "WHERE 1 = 1 ") {
    return await db.getAllAsync(`
      SELECT
        m.*,
        l.descripcion AS descripcionLinea,
        l.codigoLinea
      FROM Modelo m
      INNER JOIN Linea l ON l.codigoLinea = m.codigoLinea
      ${filtro}
      ORDER BY m.codigoLinea, m.codigo_vta
    `);
  },

  async GetByLineAsync(db, codigoLinea) {
    return await db.getAllAsync(
      "SELECT * FROM Modelo where codigoLinea= ?",
      codigoLinea,
    );
  },
  async ActualizarPrecioAsync(db, codigoModelo, nuevoPrecio) {
    await db.runAsync(
      "UPDATE Modelo SET precioVenta = ? WHERE codigoModelo = ?",
      nuevoPrecio,
      codigoModelo,
    );
  },
};

export { ModeloRepository };
