const VendedoresNumProformaRepository = {
  async AddListAsync(db, numProformasArray) {
    if (!numProformasArray?.length) return 0;

    await db.withTransactionAsync(async () => {
      for (const item of numProformasArray) {
        const exists = await db.getFirstAsync(
          "SELECT IdVendedoresNumProforma FROM VendedoresNumProforma WHERE codigoVendedor = ?",
          item.codigoVendedor,
        );

        if (exists) {
          await db.runAsync(
            "UPDATE VendedoresNumProforma SET NumeroProforma = ? WHERE codigoVendedor = ?",
            item.numeroProforma,
            item.codigoVendedor,
          );
        } else {
          await db.runAsync(
            "INSERT INTO VendedoresNumProforma (NumeroProforma, codigoVendedor) VALUES (?, ?)",
            item.numeroProforma,
            item.codigoVendedor,
          );
        }
      }
    });

    return numProformasArray.length;
  },

  async GetByVendedorAsync(db, codigoVendedor) {
    return await db.getAllAsync(
      "SELECT * FROM VendedoresNumProforma WHERE codigoVendedor = ?",
      codigoVendedor,
    );
  },

  async GetAllAsync(db) {
    return await db.getAllAsync("SELECT * FROM VendedoresNumProforma");
  },
};

export { VendedoresNumProformaRepository };
