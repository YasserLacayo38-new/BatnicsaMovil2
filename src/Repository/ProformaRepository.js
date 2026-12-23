import { formatFechaLocal } from "../Utils/Fecha.js";
import { calcularPrecio } from "../Utils/Precio.js";
import uuid from "react-native-uuid";

const ProformaRepository = {
  async AddAsync(db, { proforma, baterias, tasaCambio = 1 }) {
    try {
      const idProforma = uuid.v4();
      const fecha = formatFechaLocal(proforma.fecha);
      const tipo = Number(proforma.tipoCompraId);
      const tipoIva = Number(proforma.ivaId);
      const calcularPrecioItem = (item) =>
        Number(item.precioVentaModificado) > 0
          ? Number(item.precioVentaModificado)
          : calcularPrecio(
              proforma.porcentajePrecio,
              item.precioVenta ?? 0,
              tasaCambio,
            );

      const ventaTot = baterias.reduce(
        (acc, item) => acc + calcularPrecioItem(item) * item.cantidad,
        0,
      );

      const stockRows = await db.getAllAsync(
        `SELECT
          m.codigo_vta,
          i.cantidadActual AS totalStock,
          COALESCE(
            (SELECT SUM(pd.cantidad) FROM ProformaDetalle pd
             INNER JOIN Proforma p ON p.idProforma = pd.idProforma
             WHERE pd.codigoModelo = i.codigoModelo AND pd.valida = 1 AND p.valida = 1 and p.sincronizada = 0),
            0
          ) AS totalProformado
        FROM Inventario i
        INNER JOIN Modelo m ON m.codigoModelo = i.codigoModelo`,
      );

      const stockMap = {};
      for (const row of stockRows) {
        stockMap[row.codigo_vta] = row.totalStock - row.totalProformado;
      }

      for (const bateria of baterias) {
        const disponible = stockMap[bateria.codigo_vta] ?? 0;
        if (disponible < bateria.cantidad) {
          return {
            isSuccess: false,
            error: `Inventario insuficiente para modelo ${bateria.codigo_vta}. Disponible: ${disponible}, solicitado: ${bateria.cantidad}`,
            IdProforma: "",
          };
        }
      }

      await db.withTransactionAsync(async () => {
        await db.runAsync(
          "INSERT INTO Proforma (idProforma, NumeroProforma, codigoCliente, codigoVendedor, codigoListaPrecio, tipoIva, tipo, fechaVenta, ventaBruta, Observacion, descuento, ventaTot) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?, 0, ?)",
          idProforma,
          proforma.numeroProforma,
          proforma.clienteId,
          proforma.vendedorId,
          proforma.tipoPrecioId,
          tipoIva,
          tipo,
          fecha,
          proforma.observacion || null,
          ventaTot,
        );

        for (const bateria of baterias) {
          const idProformaDetalle = uuid.v4();
          await db.runAsync(
            "INSERT INTO ProformaDetalle (idProformaDetalle, idProforma, codigoModelo, cantidad, precioVenta, garantias,fecha, valida) VALUES (?, ?, ?, ?, ?, ?, ?,1)",
            idProformaDetalle,
            idProforma,
            bateria.codigoModelo,
            bateria.cantidad,
            calcularPrecioItem(bateria),
            bateria.garantias,
            fecha,
          );
        }

        await db.runAsync(
          "UPDATE VendedoresNumProforma SET NumeroProforma = NumeroProforma + 1 WHERE codigoVendedor = ?",
          proforma.vendedorId,
        );
      });

      return {
        isSuccess: true,
        error: "",
        IdProforma: idProforma,
        numeroProforma: proforma.numeroProforma,
      };
    } catch (ex) {
      return { isSuccess: false, error: ex.message, IdProforma: "" };
    }
  },

  async GetAllAsync(db) {
    return await db.getAllAsync(
      "SELECT * FROM Proforma WHERE valida = 1 ORDER BY fechaVenta DESC",
    );
  },

  async GetAllSinEnviarAsync(db) {
    return await db.getAllAsync(
      "SELECT * FROM Proforma WHERE valida = 1 and sincronizada = 0 ORDER BY fechaVenta DESC",
    );
  },

  async GetAllDetalleAsync(db) {
    return await db.getAllAsync(
      `SELECT
        p.idProforma,
        p.NumeroProforma,
        p.codigoCliente,
        c.nombreCliente AS Cliente,
        p.codigoVendedor,
        ve.nombre AS Vendedor,
        p.codigoListaPrecio,
        lp.descripcion AS Precio,
        p.tipoIva,
        p.tipo,
        p.fechaVenta,
        p.ventaBruta,
        p.Observacion,
        p.descuento,
        p.ventaTot,
        (SELECT COUNT(*) FROM ProformaDetalle pd WHERE pd.idProforma = p.idProforma AND pd.valida = 1) AS totalProductos
      FROM Proforma p
      INNER JOIN Cliente c ON c.codigoCliente = p.codigoCliente
      INNER JOIN Vendedor ve ON ve.codigoVendedor = p.codigoVendedor
      INNER JOIN ListaPrecio lp ON lp.codigoListaPrecio = p.codigoListaPrecio
      WHERE p.valida = 1
      ORDER BY p.fechaVenta DESC`,
    );
  },

  async GetProformasConDetalleByFechas(db, fechaInicio, fechaFin) {
    const inicio = formatFechaLocal(fechaInicio);
    const fin = formatFechaLocal(fechaFin);
    const filas = await db.getAllAsync(
      `SELECT
        p.idProforma,
        p.NumeroProforma,
        p.codigoCliente,
        c.nombreCliente AS Cliente,
        p.codigoVendedor,
        ve.nombre AS Vendedor,
        p.codigoListaPrecio,
        lp.descripcion AS Precio,
        p.tipoIva,
        p.tipo,
        p.fechaVenta,
        p.ventaBruta,
        p.Observacion,
        p.descuento,
        p.ventaTot,
        p.sincronizada,
        (SELECT COUNT(*) FROM ProformaDetalle pd WHERE pd.idProforma = p.idProforma AND pd.valida = 1) AS totalProductos
      FROM Proforma p
      INNER JOIN Cliente c ON c.codigoCliente = p.codigoCliente
      INNER JOIN Vendedor ve ON ve.codigoVendedor = p.codigoVendedor
      INNER JOIN ListaPrecio lp ON lp.codigoListaPrecio = p.codigoListaPrecio
      WHERE p.valida = 1
        AND substr(p.fechaVenta, 1, 10) >= ?
        AND substr(p.fechaVenta, 1, 10) <= ?
      ORDER BY p.fechaVenta DESC`,
      inicio,
      fin,
    );

    return filas.map((fila) => ({
      ...fila,
      sincronizada: Boolean(fila.sincronizada),
    }));
  },

  async GetProformaParaEdicionAsync(db, idProforma) {
    const cabecera = await db.getFirstAsync(
      `SELECT
        p.idProforma,
        p.NumeroProforma,
        p.codigoCliente,
        p.codigoVendedor,
        p.codigoListaPrecio,
        p.tipoIva,
        p.tipo,
        p.fechaVenta,
        p.Observacion,
        p.sincronizada,
        lp.porcentaje
      FROM Proforma p
      INNER JOIN ListaPrecio lp ON lp.codigoListaPrecio = p.codigoListaPrecio
      WHERE p.idProforma = ? AND p.valida = 1`,
      idProforma,
    );

    const productos = await db.getAllAsync(
      `SELECT
        pd.codigoModelo,
        m.codigo_vta,
        m.descripcion,
        m.precioVenta,
        pd.cantidad,
        pd.garantias,
        m.codigoLinea,
        l.descripcion AS linea, 
        pd.precioventa as precioVentaModificado
      FROM ProformaDetalle pd
      INNER JOIN Modelo m ON m.codigoModelo = pd.codigoModelo
      INNER JOIN Linea l ON l.codigoLinea = m.codigoLinea
      WHERE pd.idProforma = ? AND pd.valida = 1`,
      idProforma,
    );

    return {
      cabecera: cabecera
        ? { ...cabecera, sincronizada: Boolean(cabecera.sincronizada) }
        : null,
      productos,
    };
  },

  async UpdateAsync(db, { idProforma, proforma, baterias, tasaCambio = 1 }) {
    try {
      const existente = await db.getFirstAsync(
        "SELECT sincronizada FROM Proforma WHERE idProforma = ? AND valida = 1",
        idProforma,
      );
      if (!existente) {
        return { isSuccess: false, error: "La proforma no existe" };
      }
      if (existente.sincronizada) {
        return {
          isSuccess: false,
          error: "No se puede editar una proforma sincronizada",
        };
      }

      const fecha = formatFechaLocal(proforma.fecha);
      const tipo = Number(proforma.tipoCompraId);
      const tipoIva = Number(proforma.ivaId);
      const calcularPrecioItem = (item) =>
        Number(item.precioVentaModificado) > 0
          ? Number(item.precioVentaModificado)
          : calcularPrecio(
              proforma.porcentajePrecio,
              item.precioVenta ?? 0,
              tasaCambio,
            );

      const ventaTot = baterias.reduce(
        (acc, item) => acc + calcularPrecioItem(item) * item.cantidad,
        0,
      );

      const stockRows = await db.getAllAsync(
        `SELECT
          m.codigo_vta,
          i.cantidadActual AS totalStock,
          COALESCE(
            (SELECT SUM(pd.cantidad) FROM ProformaDetalle pd
             INNER JOIN Proforma p ON p.idProforma = pd.idProforma
             WHERE pd.codigoModelo = i.codigoModelo
               AND pd.valida = 1
               AND p.valida = 1
               AND p.sincronizada = 0
               AND p.idProforma <> ?),
            0
          ) AS totalProformado
        FROM Inventario i
        INNER JOIN Modelo m ON m.codigoModelo = i.codigoModelo`,
        idProforma,
      );

      const stockMap = {};
      for (const row of stockRows) {
        stockMap[row.codigo_vta] = row.totalStock - row.totalProformado;
      }

      for (const bateria of baterias) {
        const disponible = stockMap[bateria.codigo_vta] ?? 0;
        if (disponible < bateria.cantidad) {
          return {
            isSuccess: false,
            error: `Inventario insuficiente para modelo ${bateria.codigo_vta}. Disponible: ${disponible}, solicitado: ${bateria.cantidad}`,
          };
        }
      }

      await db.withTransactionAsync(async () => {
        await db.runAsync(
          `UPDATE Proforma
           SET codigoCliente = ?,
               codigoVendedor = ?,
               codigoListaPrecio = ?,
               tipoIva = ?,
               tipo = ?,
               fechaVenta = ?,
               Observacion = ?,
               ventaTot = ?
           WHERE idProforma = ? AND sincronizada = 0`,
          proforma.clienteId,
          proforma.vendedorId,
          proforma.tipoPrecioId,
          tipoIva,
          tipo,
          fecha,
          proforma.observacion || null,
          ventaTot,
          idProforma,
        );

        await db.runAsync(
          "DELETE FROM ProformaDetalle WHERE idProforma = ?",
          idProforma,
        );

        for (const bateria of baterias) {
          const idProformaDetalle = uuid.v4();
          await db.runAsync(
            "INSERT INTO ProformaDetalle (idProformaDetalle, idProforma, codigoModelo, cantidad, precioVenta, garantias,fecha, valida) VALUES (?, ?, ?, ?, ?, ?, ?,1)",
            idProformaDetalle,
            idProforma,
            bateria.codigoModelo,
            bateria.cantidad,
            calcularPrecioItem(bateria),
            bateria.garantias,
            fecha,
          );
        }
      });

      return { isSuccess: true, error: "" };
    } catch (ex) {
      return { isSuccess: false, error: ex.message };
    }
  },

  async GetProformaDetalleById(db, idProforma) {
    const cabecera = await db.getFirstAsync(
      `SELECT
        p.NumeroProforma AS numeroProforma,
        p.fechaVenta AS fecha,
        c.nombreCliente AS cliente,
        ve.nombre AS vendedor,
        ve.telefono AS telefonoVendedor,
        ve.abreviatura AS abreviaturaVendedor,
        lp.descripcion AS tipoPrecio,
        CASE WHEN p.tipoIva = 2 THEN 'Aplica IVA' ELSE 'No aplica IVA' END AS tipoIva,
        CASE WHEN p.tipoIva = 2 THEN 0.15 ELSE 0 END AS iva,
        p.descuento AS descuento,
        p.Observacion AS observaciones
      FROM Proforma p
      INNER JOIN Cliente c ON c.codigoCliente = p.codigoCliente
      INNER JOIN Vendedor ve ON ve.codigoVendedor = p.codigoVendedor
      INNER JOIN ListaPrecio lp ON lp.codigoListaPrecio = p.codigoListaPrecio
      WHERE p.idProforma = ? AND p.valida = 1`,
      idProforma,
    );

    const productos = await db.getAllAsync(
      `SELECT
        pd.idProformaDetalle,
        pd.codigoModelo,
        Mol.codigo_vta AS codigoVta,
        Mol.descripcion,
        pd.cantidad,
        pd.precioVenta AS precioUnitario,
        pd.garantias
      FROM ProformaDetalle pd
      LEFT JOIN Modelo Mol ON Mol.codigoModelo = pd.codigoModelo
      WHERE pd.idProforma = ? AND pd.valida = 1`,
      idProforma,
    );

    const filasConstantes = await db.getAllAsync(
      `SELECT codigoConstante, valor
       FROM Constantes
       WHERE activo = 1
         AND codigoConstante IN ('RUC', 'SW', 'TFC', 'DIR')`,
    );

    const constantes = filasConstantes.reduce((acc, fila) => {
      acc[fila.codigoConstante] = fila.valor;
      return acc;
    }, {});

    const cabeceraConConstantes = cabecera
      ? {
          ...cabecera,
          ruc: constantes.RUC ?? null,
          sitioWeb: constantes.SW ?? null,
          telefonoClaro: constantes.TFC ?? null,
          direccion: constantes.DIR ?? null,
        }
      : null;

    return { cabecera: cabeceraConConstantes, productos };
  },

  async GetAllProformaDetalleAsync(db) {
    const Proformas = (
      await db.getAllAsync("SELECT * FROM Proforma where sincronizada = 0")
    ).map((p) => ({
      ...p,
      sincronizada: Boolean(p.sincronizada),
      valida: Boolean(p.valida),
    }));
    const ProformasDetalles = (
      await db.getAllAsync(`SELECT pd.* FROM ProformaDetalle pd  
                          INNER JOIN Proforma p ON p.idProforma = pd.idProforma 
                          where p.sincronizada = 0
                          `)
    ).map((pd) => ({ ...pd, valida: Boolean(pd.valida) }));

    return { Proformas, ProformasDetalles };
  },

  async DeleteAllProformasAsync(db) {
    await db.withTransactionAsync(async () => {
      const detalles = await db.getAllAsync(
        `SELECT
           pd.codigoModelo,
           p.codigoVendedor,
           SUM(pd.cantidad) AS cantidad
         FROM ProformaDetalle pd
         INNER JOIN Proforma p ON p.idProforma = pd.idProforma
         WHERE pd.valida = 1 AND p.valida = 1 AND p.sincronizada = 0
         GROUP BY pd.codigoModelo, p.codigoVendedor`,
      );

      for (const d of detalles) {
        await db.runAsync(
          "UPDATE Inventario SET cantidadActual = cantidadActual - ? WHERE codigoModelo = ? AND codigoVendedor = ?",
          d.cantidad,
          d.codigoModelo,
          d.codigoVendedor,
        );
      }

      await db.runAsync(
        "UPDATE Proforma SET sincronizada = 1 WHERE sincronizada = 0",
      );
    });
  },

  async DesactivarProformaAsync(db, idProforma) {
    await db.withTransactionAsync(async () => {
      await db.runAsync(
        "UPDATE Proforma SET valida = 0 WHERE idProforma = ?",
        idProforma,
      );
      await db.runAsync(
        "UPDATE ProformaDetalle SET valida = 0 WHERE idProforma = ?",
        idProforma,
      );
    });
  },
};

export { ProformaRepository };
