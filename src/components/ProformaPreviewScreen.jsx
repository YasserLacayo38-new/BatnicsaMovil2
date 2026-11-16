import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  StatusBar,
} from "react-native";
import { WebView } from "react-native-webview";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { useSQLiteContext } from "expo-sqlite";
import { ProformaRepository } from "../Repository/ProformaRepository.js";
import { formatMoney } from "../Utils/Moneda.js";
import { formatDate } from "../Utils/Fecha.js";

const escaparHTML = (valor) =>
  String(valor ?? "").replace(
    /[&<>"']/g,
    (caracter) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[caracter],
  );

const PDF_PAGE_WIDTH = 250;
const PDF_PAGE_HEIGHT = 792;

function crearHTML(proforma) {
  const productos = proforma.productos || proforma.detalles || [];

  const numeroProforma = proforma.numero ?? "—";
  const numeroConAbreviatura = proforma.abreviaturaVendedor
    ? `${proforma.abreviaturaVendedor}-${numeroProforma}`
    : numeroProforma;

  const filas = productos
    .map((producto) => {
      const cantidad = Number(producto.cantidad || 0);
      const precio = Number(producto.precioUnitario ?? producto.precio ?? 0);
      const subtotal = Number(producto.subtotal ?? cantidad * precio);

      return `
      <tr>
        <td  colspan="3">${escaparHTML(producto.nombre ?? "Producto")}</td>
      </tr>
      <tr>
        <td  colspan="3">${escaparHTML(producto.descripcion ?? "Producto")}</td>
      </tr>
      <tr class="RowBottom">
        <td class="number">${cantidad}</td>
        <td class="number">${formatMoney(precio)}</td>
        <td class="number">${formatMoney(subtotal)}</td>
      </tr>
    `;
    })
    .join("");

  const subtotal = Number(proforma.subtotal ?? proforma.ventaBruta ?? 0);
  const descuento = Number(proforma.descuento || 0);
  const iva = Number(proforma.iva || 0) * subtotal;
  const total = Number(
    proforma.total ?? proforma.ventaTot ?? subtotal - descuento + iva,
  );

  return `
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport"
            content="width=device-width, initial-scale=1.0" />
      <style>
        * { box-sizing: border-box; }
        body {
          font-family: Arial, Helvetica, sans-serif;
          color: #222;
          background: #fff;
          margin: 10px;
          padding: 24px;
          font-size: 12px;
        }
        .document {
          width: 100%;
          max-width: 250px;
          margin: auto;
        }
        .header {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
          border-bottom: 2px solid #222;
          padding-bottom: 16px;
        }
        h1 { font-size: 22px; margin: 0 0 8px; }
        h2 { font-size: 16px; margin: 20px 0 10px; }
        p { margin: 4px 0; }
        .muted { color: #666; }
        .number { text-align: center; white-space: nowrap; }
        .details {
          display: grid;
          grid-template-columns: max-content 1fr;
          column-gap: 12px;
          row-gap: 4px;
          margin: 20px 0;
        }
        .label {
          font-size: 10px;
          white-space: nowrap;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 12px;
        }
        th {
          text-align: left;
          padding: 2px 6px;
        }
        td {
          padding: 6px 6px;
          overflow-wrap: anywhere;
        }
        .RowBottom {
         border-bottom: 1px solid #ddd;
        }
        th.number { text-align: right; }
        .totals {
          width: 100%;
          max-width: 330px;
          margin: 20px 0 0 auto;
        }
        .total-row {
          display: flex;
          justify-content: space-between;
          gap: 12px;
          padding: 7px 0;
        }
        .grand-total {
          font-size: 16px;
          font-weight: bold;
          border-top: 2px solid #222;
          margin-top: 5px;
          padding-top: 12px;
        }
        .observations {
          margin-top: 24px;
          overflow-wrap: anywhere;
        }
        .footer {
          border-top: 1px solid #ddd;
          margin-top: 30px;
          padding-top: 12px;
          text-align: center;
          color: #666;
        }
        @media print {
          @page { margin: 0; }
          body { padding: 0; }
        }
      </style>
    </head>
    <body>
      <main class="document">
        <header class="header">
          <div>
            <h1>${escaparHTML("BATNICSA")}</h1>
          </div>
          <div>
            <h1>PROFORMA N.º ${escaparHTML(numeroConAbreviatura)}</h1>
          </div>
        </header>

        <section class="details">
          <span class="label">FECHA :  </span>
          <span>${escaparHTML(proforma.fecha ?? "—")}</span>

          <span class="label">CLIENTE : </span>
          <span>${escaparHTML(
            proforma.nombreCliente ??
              proforma.cliente ??
              proforma.codigoCliente ??
              "No especificado",
          )}</span>

          <span class="label">VENDEDOR : </span>
          <span>${escaparHTML(proforma.vendedor ?? proforma.codigoVendedor ?? "—")}</span>

          <span class="label">TELEFONO: </span>
          <span>${escaparHTML(proforma.telefonoVendedor ?? "—")}</span>

          <span class="label">NUMERO RUC: </span>
          <span>${escaparHTML(proforma.ruc ?? "—")}</span>

          <span class="label">SITIO WEB: </span>
          <span>${escaparHTML(proforma.sitioWeb ?? "—")}</span>

          <span class="label">TELEFONO CLARO: </span>
          <span>${escaparHTML(proforma.telefonoClaro ?? "—")}</span>

          <span class="label">DIRECCION: </span>
          <span>${escaparHTML(proforma.direccion ?? "—")}</span>
        </section>

  

        <table>
          <thead>
            <tr>
              <th>MODELO</th>   
            </tr>
            <tr>
              <th>DESCRIPCION</th>   
            </tr>
            <tr>
              <th>CANT.</th>
              <th>P.UNIT</th>
              <th>SUB_TOTAL</th>
            </tr>
          </thead>
          <tbody>
            ${
              filas ||
              `
              <tr>
                <td colspan="4">No hay productos.</td>
              </tr>
            `
            }
          </tbody>
        </table>

        <section class="totals">
          <div class="total-row">
            <span>Subtotal</span>
            <span>${formatMoney(subtotal)}</span>
          </div>
          <div class="total-row">
            <span>Descuento</span>
            <span>${formatMoney(descuento)}</span>
          </div>
          <div class="total-row">
            <span>IVA</span>
            <span>${formatMoney(iva)}</span>
          </div>
          <div class="total-row grand-total">
            <span>TOTAL</span>
            <span>${formatMoney(total)}</span>
          </div>
        </section>

        <footer class="footer">
          Gracias por su preferencia.
        </footer>
      </main>
    </body>
    </html>
  `;
}

export default function ProformaPreviewScreen({ route }) {
  const navigation = useNavigation();
  const db = useSQLiteContext();
  const { idProforma } = route.params ?? {};
  const [detalle, setDetalle] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [procesando, setProcesando] = useState(false);

  useEffect(() => {
    let activo = true;
    async function cargarDetalle() {
      try {
        const data = await ProformaRepository.GetProformaDetalleById(
          db,
          idProforma,
        );

        if (activo) setDetalle(data);
      } finally {
        if (activo) setCargando(false);
      }
    }
    if (idProforma) {
      cargarDetalle();
    } else {
      setCargando(false);
    }
    return () => {
      activo = false;
    };
  }, [db, idProforma]);

  const proforma = detalle?.cabecera
    ? {
        numero: detalle.cabecera.numeroProforma,
        fecha: formatDate(detalle.cabecera.fecha),
        cliente: detalle.cabecera.cliente,
        vendedor: detalle.cabecera.vendedor,
        telefonoVendedor: detalle.cabecera.telefonoVendedor,
        abreviaturaVendedor: detalle.cabecera.abreviaturaVendedor,
        ruc: detalle.cabecera.ruc,
        sitioWeb: detalle.cabecera.sitioWeb,
        telefonoClaro: detalle.cabecera.telefonoClaro,
        direccion: detalle.cabecera.direccion,
        listaPrecio: detalle.cabecera.tipoPrecio,
        productos: detalle.productos.map((p) => ({
          nombre: p.codigoVta,
          descripcion: p.descripcion,
          cantidad: p.cantidad,
          precioUnitario: p.precioUnitario,
        })),
        subtotal: detalle.productos.reduce(
          (total, p) => total + p.cantidad * p.precioUnitario,
          0,
        ),
        descuento: detalle.cabecera.descuento ?? 0,
        iva: detalle.cabecera.iva,
        observaciones: detalle.cabecera.observaciones,
      }
    : null;

  const html = useMemo(() => crearHTML(proforma || {}), [proforma]);

  const generarPDF = async () => {
    try {
      setProcesando(true);

      const resultado = await Print.printToFileAsync({
        html,
        base64: false,
        width: PDF_PAGE_WIDTH,
        height: PDF_PAGE_HEIGHT,
      });

      const disponible = await Sharing.isAvailableAsync();

      if (disponible) {
        await Sharing.shareAsync(resultado.uri, {
          mimeType: "application/pdf",
          UTI: "com.adobe.pdf",
          dialogTitle: "Proforma PDF",
        });
      } else {
        Alert.alert(
          "PDF generado",
          `El archivo se guardó temporalmente en:\n${resultado.uri}`,
        );
      }
    } catch (error) {
      Alert.alert("Error", "No se pudo generar el PDF de la proforma.");
      console.error(error);
    } finally {
      setProcesando(false);
    }
  };

  const imprimir = async () => {
    try {
      setProcesando(true);
      await Print.printAsync({
        html,
        width: PDF_PAGE_WIDTH,
        height: PDF_PAGE_HEIGHT,
      });
    } catch (error) {
      Alert.alert("Error", "No se pudo abrir la opción de impresión.");
      console.error(error);
    } finally {
      setProcesando(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.headerButton}
          accessibilityLabel="Volver"
        >
          <Ionicons name="arrow-back" size={24} color="#222" />
        </TouchableOpacity>

        <View style={styles.headerTitle}>
          <Text style={styles.title}>Vista previa</Text>
          <Text style={styles.subtitle}>Proforma en documento</Text>
        </View>
      </View>

      {cargando ? (
        <View style={styles.stateContainer}>
          <ActivityIndicator size="large" color="#2563eb" />
        </View>
      ) : !proforma ? (
        <View style={styles.stateContainer}>
          <Text style={styles.stateText}>Sin datos</Text>
        </View>
      ) : (
        <>
          <View style={styles.preview}>
            <WebView
              originWhitelist={["*"]}
              source={{ html }}
              style={styles.webView}
              backgroundColor="#e9edf2"
              showsVerticalScrollIndicator
              javaScriptEnabled={false}
            />
          </View>

          <View style={styles.actions}>
            <TouchableOpacity
              style={[styles.button, styles.secondaryButton]}
              onPress={generarPDF}
              disabled={procesando}
            >
              <Ionicons name="document-text-outline" size={20} color="#222" />
              <Text style={styles.secondaryText}>Generar PDF</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.button, styles.primaryButton]}
              onPress={imprimir}
              disabled={procesando}
            >
              <Ionicons name="print-outline" size={20} color="#fff" />
              <Text style={styles.primaryText}>Imprimir</Text>
            </TouchableOpacity>
          </View>

          {procesando && (
            <View style={styles.loading}>
              <ActivityIndicator size="small" color="#2563eb" />
              <Text style={styles.loadingText}>Procesando documento...</Text>
            </View>
          )}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f6f8",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: "#fff",
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#ddd",
  },
  headerButton: {
    padding: 8,
  },
  headerTitle: {
    marginLeft: 10,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    color: "#222",
  },
  subtitle: {
    fontSize: 12,
    color: "#666",
    marginTop: 3,
  },
  preview: {
    flex: 1,
    margin: 12,
    overflow: "hidden",
    borderRadius: 8,
    backgroundColor: "#e9edf2",
  },
  webView: {
    flex: 1,
    backgroundColor: "#e9edf2",
  },
  actions: {
    flexDirection: "row",
    gap: 10,
    padding: 12,
    backgroundColor: "#fff",
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "#ddd",
  },
  button: {
    flex: 1,
    minHeight: 48,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: 8,
  },
  secondaryButton: {
    backgroundColor: "#eee",
  },
  primaryButton: {
    backgroundColor: "#2563eb",
  },
  secondaryText: {
    color: "#222",
    fontWeight: "600",
  },
  primaryText: {
    color: "#fff",
    fontWeight: "600",
  },
  loading: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    padding: 10,
  },
  loadingText: {
    color: "#555",
    fontSize: 12,
  },
  stateContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  stateText: {
    color: "#64748b",
    fontSize: 16,
  },
});
