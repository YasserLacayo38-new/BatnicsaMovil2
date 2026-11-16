const ClienteRepository = {
  async AddListAsync(db, clientesArray) {
    if (!clientesArray?.length) return 0;

    await db.withTransactionAsync(async () => {
      for (const item of clientesArray) {
        await db.runAsync(
          `INSERT INTO Cliente (codigoCliente, nombreCliente, codigoVendedor, codigoListaPrecio)
           VALUES (?, ?, ?, ?)
           ON CONFLICT(codigoCliente) DO UPDATE SET
             nombreCliente = excluded.nombreCliente,
             codigoVendedor = excluded.codigoVendedor,
             codigoListaPrecio = excluded.codigoListaPrecio`,
          item.codigoCliente,
          item.nombreCliente,
          item.codigoVendedor,
          item.codigoListaPrecio,
        );
      }
    });

    return clientesArray.length;
  },

  async GetAllAsync(db) {
    return await db.getAllAsync("SELECT * FROM Cliente order by nombreCliente");
  },
};

export { ClienteRepository };
