import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useSQLiteContext } from "expo-sqlite";
import { Ionicons } from "@expo/vector-icons";
import { ProformaRepository } from "../Repository/ProformaRepository.js";
import { styles } from "../Styles/ProformaViewStyle";
import { formatDate } from "../Utils/Fecha.js";
import { formatMoney } from "../Utils/Moneda.js";

export default function ProformaScreen({ route }) {
  const navigation = useNavigation();
  const db = useSQLiteContext();
  const { idProforma } = route.params ?? {};
  const [detalle, setDetalle] = useState(null);
  const [cargando, setCargando] = useState(true);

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
        listaPrecio: detalle.cabecera.tipoPrecio,
        tipoIva: detalle.cabecera.tipoIva,
        productos: detalle.productos.map((p) => ({
          id: p.idProformaDetalle,
          nombre: p.codigoVta,
          descripcion: p.descripcion,
          cantidad: p.cantidad,
          precio: p.precioUnitario,
          garantias: p.garantias,
        })),
        descuento: detalle.cabecera.descuento ?? 0,
        iva: detalle.cabecera.iva,
        observaciones: detalle.cabecera.observaciones,
      }
    : null;

  const ventaBruta = proforma
    ? proforma.productos.reduce(
        (total, producto) => total + producto.cantidad * producto.precio,
        0,
      )
    : 0;

  const descuento = proforma?.descuento ?? 0;
  const montoIva = ventaBruta * (proforma?.iva ?? 0);
  const total = ventaBruta - descuento + montoIva;

  return (
    <View style={styles.safeArea}>
      {/* Encabezado */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.headerButton}
          accessibilityLabel="Volver"
        >
          <Ionicons name="arrow-back" size={24} color="#222" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {proforma ? `Proforma N° ${proforma.numero}` : "Proforma"}
        </Text>
      </View>

      {cargando ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007bff" />
        </View>
      ) : !proforma ? (
        <View style={styles.loadingContainer}>
          <Text style={styles.emptyText}>Sin datos</Text>
        </View>
      ) : (
        <ScrollView
          style={styles.screen}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          {/* Información general */}
          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <InfoField
                label="N° Proforma"
                value={proforma.numero}
                prominent
              />
              <InfoField label="Fecha" value={proforma.fecha} prominent />
            </View>

            <View style={styles.infoRow}>
              <InfoField label="Cliente" value={proforma.cliente} />
              <InfoField label="Vendedor" value={proforma.vendedor} />
            </View>

            <View style={styles.infoRow}>
              <InfoField label="Lista de precio" value={proforma.listaPrecio} />
              <InfoField label="Tipo Iva" value={proforma.tipoIva} />
            </View>
          </View>

          {/* Productos */}
          <View style={styles.productsCard}>
            <View style={styles.tableHeader}>
              <Text style={[styles.columnNumber, styles.tableHeaderText]}>
                #
              </Text>
              <Text style={[styles.columnProduct, styles.tableHeaderText]}>
                Producto
              </Text>
              <Text style={[styles.columnQuantity, styles.tableHeaderText]}>
                Cant.
              </Text>
              <Text style={[styles.columnPrice, styles.tableHeaderText]}>
                P. Unit.
              </Text>
              <Text style={[styles.columnTotal, styles.tableHeaderText]}>
                Total
              </Text>
            </View>

            {proforma.productos.map((producto, index) => (
              <View key={producto.id} style={styles.productRow}>
                <Text style={styles.columnNumber}>{index + 1}</Text>

                <View style={styles.columnProduct}>
                  <Text style={styles.productName}>{producto.nombre}</Text>
                  <Text style={styles.productDescription}>
                    {producto.descripcion}
                  </Text>
                  {producto.garantias ? (
                    <Text style={styles.productDescription}>
                      Garantías: {producto.garantias}
                    </Text>
                  ) : null}
                </View>

                <Text style={styles.columnQuantity}>{producto.cantidad}</Text>

                <Text style={styles.columnPrice}>
                  {formatMoney(producto.precio)}
                </Text>

                <Text style={styles.columnTotal}>
                  {formatMoney(producto.cantidad * producto.precio)}
                </Text>
              </View>
            ))}
          </View>

          {/* Totales */}
          <View style={styles.summaryCard}>
            <SummaryRow label="Subtotal:" value={formatMoney(ventaBruta)} />
            {descuento > 0 ? (
              <SummaryRow label="Descuento:" value={formatMoney(descuento)} />
            ) : null}
            <SummaryRow label="IVA:" value={formatMoney(montoIva)} />
            <View style={styles.finalTotal}>
              <Text style={styles.finalTotalLabel}>Total:</Text>
              <Text style={styles.finalTotalValue}>{formatMoney(total)}</Text>
            </View>
          </View>

          {/* Observaciones */}
          <View style={styles.observationsCard}>
            <Text style={styles.observationsTitle}>Observaciones</Text>

            <Text style={styles.observationsText}>
              {proforma.observaciones || "Sin observaciones"}
            </Text>
          </View>
        </ScrollView>
      )}
    </View>
  );
}

function InfoField({ label, value, prominent = false }) {
  return (
    <View style={styles.infoField}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={[styles.infoValue, prominent && styles.infoValueProminent]}>
        {value}
      </Text>
    </View>
  );
}

function SummaryRow({ label, value }) {
  return (
    <View style={styles.summaryRow}>
      <Text style={styles.summaryLabel}>{label}</Text>
      <Text style={styles.summaryValue}>{value}</Text>
    </View>
  );
}
