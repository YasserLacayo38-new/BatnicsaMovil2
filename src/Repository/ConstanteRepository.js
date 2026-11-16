const ConstanteRepository = {
  async AddListAsync(db, constantesArray) {
    if (!constantesArray?.length) return 0;

    await db.withTransactionAsync(async () => {
      for (const item of constantesArray) {
        await db.runAsync(
          `INSERT INTO Constantes (codigoConstante, descripcion, valor, validoDesde, ValidoHasta, activo)
           VALUES (?, ?, ?, ?, ?, ?)
           ON CONFLICT(codigoConstante) DO UPDATE SET
             descripcion = excluded.descripcion,
             valor = excluded.valor,
             validoDesde = excluded.validoDesde,
             ValidoHasta = excluded.ValidoHasta,
             activo = excluded.activo`,
          item.codigoConstante,
          item.descripcion,
          item.valor,
          item.validoDesde,
          item.validoHasta ?? null,
          item.activo == null ? null : item.activo ? 1 : 0,
        );
      }
    });

    return constantesArray.length;
  },

  async GetValorByCodigoAsync(db, codigoConstante) {
    const fila = await db.getFirstAsync(
      "SELECT valor FROM Constantes WHERE codigoConstante = ? AND activo = 1",
      codigoConstante,
    );
    return fila?.valor ?? null;
  },
};

export { ConstanteRepository };
