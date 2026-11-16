const GarantiaRepository = {
  async AddListAsync(db, garantiasArray) {
    await db.withTransactionAsync(async () => {
      for (const garantia of garantiasArray) {
        const exists = await db.getFirstAsync(
          "SELECT idGarantia FROM Garantia WHERE idGarantia = ?",
          garantia.idGarantia,
        );

        if (!exists) {
          await db.runAsync(
            "INSERT INTO Garantia (idGarantia, numeroGarantia, codigoGarantia, codigoModelo, fechaRemision) VALUES (?, ?, ?, ?, ?)",
            garantia.idGarantia,
            garantia.numeroGarantia,
            garantia.codigoGarantia,
            garantia.codigoModelo,
            garantia.fechaRemision,
          );
        }
      }
    });
    return garantiasArray.length;
  },

  async GetAllAsync(db) {
    return await db.getAllAsync(
      "SELECT * FROM Garantia ORDER BY fechaRemsion DESC",
    );
  },

  async GetAllGarantiasDisponiblesByModelo(db, codigoModelo) {
    return await db.getAllAsync(
      `SELECT
         g.idGarantia,
         g.numeroGarantia,
         g.codigoGarantia,
         g.codigoModelo,
         g.fechaRemision
       FROM Garantia g
       LEFT JOIN ProformaDetalleGarantia pdg ON pdg.idGarantia = g.idGarantia
       LEFT JOIN ProformaDetalle pd
         ON pd.idProformaDetalle = pdg.idProformaDetalle
        AND pd.valida = 1
       WHERE g.codigoModelo = ? 
         AND pd.idProformaDetalle IS NULL
       ORDER BY g.numeroGarantia`,
      codigoModelo,
    );
  },
};

export { GarantiaRepository };
