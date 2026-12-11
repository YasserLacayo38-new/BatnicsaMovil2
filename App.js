import { NavigationContainer } from "@react-navigation/native";
import Main from "./src/Main";
import { SQLiteProvider } from "expo-sqlite";

export default function App() {
  return (
    <SQLiteProvider databaseName="app2.db" onInit={initializeDatabase}>
      <NavigationContainer>
        <Main />
      </NavigationContainer>
    </SQLiteProvider>
  );
}

async function initializeDatabase(db) {
  await db.execAsync(`

    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS Vendedor (
      codigoVendedor TEXT PRIMARY KEY NOT NULL,
      nombre TEXT NOT NULL,
      abreviatura TEXT NOT NULL,
      telefono TEXT
    );

    CREATE TABLE IF NOT EXISTS ListaPrecio (
      codigoListaPrecio TEXT PRIMARY KEY NOT NULL,
      descripcion TEXT NOT NULL,
      porcentaje REAL,
      precioBase INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS Linea (
      codigoLinea TEXT PRIMARY KEY NOT NULL,
      descripcion TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS Modelo (
      codigoModelo TEXT PRIMARY KEY NOT NULL,
      codigo_vta TEXT NOT NULL,
      codigoLinea TEXT NOT NULL,
      descripcion TEXT NOT NULL,
      precioVenta REAL,
      tipoBateria TEXT NOT NULL,
      FOREIGN KEY (codigoLinea) REFERENCES Linea(codigoLinea)
    );

    CREATE TABLE IF NOT EXISTS Cliente (
      codigoCliente TEXT PRIMARY KEY NOT NULL,
      nombreCliente TEXT NOT NULL,
      codigoVendedor TEXT NOT NULL,
      codigoListaPrecio TEXT NOT NULL,
      FOREIGN KEY (codigoVendedor) REFERENCES Vendedor(codigoVendedor),
      FOREIGN KEY (codigoListaPrecio) REFERENCES ListaPrecio(codigoListaPrecio)
    );

    CREATE TABLE IF NOT EXISTS Remision (
      idRemision INTEGER PRIMARY KEY NOT NULL,
      numcom TEXT NOT NULL,
      codigoVendedor TEXT NOT NULL,
      fechaRemision TEXT NOT NULL,
      FOREIGN KEY (codigoVendedor) REFERENCES Vendedor(codigoVendedor)
    );

    CREATE TABLE IF NOT EXISTS RemisionDetalle (
      idRemisionDetalle INTEGER NOT NULL,
      numcom TEXT NOT NULL,
      codigoModelo TEXT NOT NULL,
      cantidad INTEGER NOT NULL,
      PRIMARY KEY (idRemisionDetalle, numcom, codigoModelo)
    );

    CREATE TABLE IF NOT EXISTS VendedoresNumProforma (
      IdVendedoresNumProforma INTEGER PRIMARY KEY AUTOINCREMENT,
      NumeroProforma INTEGER NOT NULL,
      codigoVendedor TEXT NOT NULL,
      FOREIGN KEY (codigoVendedor) REFERENCES Vendedor(codigoVendedor)
    );

    CREATE TABLE IF NOT EXISTS Proforma (
      idProforma TEXT PRIMARY KEY NOT NULL,
      NumeroProforma INTEGER NOT NULL,
      codigoCliente TEXT NOT NULL,
      codigoVendedor TEXT NOT NULL,
      codigoListaPrecio TEXT NOT NULL,
      tipoIva INTEGER,
      tipo INTEGER NOT NULL,
      fechaVenta TEXT NOT NULL,
      ventaBruta REAL NOT NULL,
      Observacion TEXT,
      descuento REAL NOT NULL,
      ventaTot REAL,
      sincronizada INTEGER NOT NULL DEFAULT 0,
      valida INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS ProformaDetalle (
      idProformaDetalle TEXT PRIMARY KEY ,
      idProforma TEXT NOT NULL,
      codigoModelo TEXT NOT NULL,
      cantidad INTEGER NOT NULL,
      precioVenta REAL NOT NULL,
      fecha TEXT NOT NULL,
      garantias TEXT NOT NULL,
      valida INTEGER NOT NULL DEFAULT 1,
      FOREIGN KEY (idProforma) REFERENCES Proforma(idProforma)
    );

    CREATE TABLE IF NOT EXISTS Inventario (
      idInventario INTEGER PRIMARY KEY AUTOINCREMENT,
      codigoModelo TEXT NOT NULL,
      codigoVendedor TEXT NOT NULL,
      cantidadActual INTEGER NOT NULL,
      cantidadInicial INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (codigoModelo) REFERENCES Modelo(codigoModelo),
      FOREIGN KEY (codigoVendedor) REFERENCES Vendedor(codigoVendedor)
    );

    CREATE TABLE IF NOT EXISTS Constantes (
      idConstante INTEGER PRIMARY KEY AUTOINCREMENT,
      codigoConstante TEXT NOT NULL UNIQUE,
      descripcion TEXT NOT NULL,
      valor TEXT NOT NULL,
      validoDesde TEXT NOT NULL,
      ValidoHasta TEXT,
      activo INTEGER
    );

  `);

  try {
    await db.execAsync(
      "ALTER TABLE Inventario ADD COLUMN cantidadInicial INTEGER NOT NULL DEFAULT 0;",
    );
  } catch {
    // La columna ya existe en bases creadas previamente.
  }
}
