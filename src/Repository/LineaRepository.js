const LineaRepository = {
  async AddListAsync(db, lineasArray) {
    const existing = await db.getAllAsync("SELECT codigoLinea FROM Linea");
    const existingSet = new Set(existing.map((r) => r.codigoLinea));

    const newItems = lineasArray.filter(
      (item) => !existingSet.has(item.codigoLinea),
    );

    if (newItems.length === 0) return 0;

    await db.withTransactionAsync(async () => {
      for (const item of newItems) {
        await db.runAsync(
          "INSERT INTO Linea (codigoLinea, descripcion) VALUES (?, ?)",
          item.codigoLinea,
          item.descripcion,
        );
      }
    });

    return newItems.length;
  },

  async GetAllAsync(db) {
    return await db.getAllAsync("SELECT * FROM Linea");
  },
};

export { LineaRepository };