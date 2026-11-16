const VendedorRepository = {
  async AddListAsync(db, vendedoresArray) {
    if (!vendedoresArray?.length) return 0;

    await db.withTransactionAsync(async () => {
      for (const item of vendedoresArray) {
        await db.runAsync(
          `INSERT INTO Vendedor (codigoVendedor, nombre, abreviatura, telefono)
           VALUES (?, ?, ?, ?)
           ON CONFLICT(codigoVendedor) DO UPDATE SET
             nombre = excluded.nombre,
             abreviatura = excluded.abreviatura,
             telefono = COALESCE(excluded.telefono, Vendedor.telefono)`,
          item.codigoVendedor,
          item.nombre,
          item.abreviatura,
          item.telefono || null,
        );
      }
    });

    return vendedoresArray.length;
  },

  async AddAsync(db, vendedor) {
    await db.runAsync(
      `INSERT INTO Vendedor (codigoVendedor, nombre, abreviatura, telefono)
       VALUES (?, ?, ?, ?)
       ON CONFLICT(codigoVendedor) DO UPDATE SET
         nombre = excluded.nombre,
         abreviatura = excluded.abreviatura,
         telefono = COALESCE(excluded.telefono, Vendedor.telefono)`,
      vendedor.codigoVendedor,
      vendedor.nombre,
      vendedor.abreviatura,
      vendedor.telefono || null,
    );

    return 1;
  },

  async GetAllAsync(db) {
    return await db.getAllAsync("SELECT * FROM Vendedor");
  },
};

export { VendedorRepository };
