const ListaPrecioRepository = {
  async AddListAsync(db, listaPreciosArray) {
    if (!listaPreciosArray?.length) return 0;

    await db.withTransactionAsync(async () => {
      for (const item of listaPreciosArray) {
        await db.runAsync(
          `INSERT INTO ListaPrecio (codigoListaPrecio, descripcion, porcentaje, precioBase)
           VALUES (?, ?, ?, ?)
           ON CONFLICT(codigoListaPrecio) DO UPDATE SET
             descripcion = excluded.descripcion,
             porcentaje = excluded.porcentaje,
             precioBase = excluded.precioBase`,
          item.codigoListaPrecio,
          item.descripcion,
          item.porcentaje,
          item.precioBase,
        );
      }
    });

    return listaPreciosArray.length;
  },

  async GetAllAsync(db) {
    return await db.getAllAsync("SELECT * FROM ListaPrecio");
  },
};

export { ListaPrecioRepository };
