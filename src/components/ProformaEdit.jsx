import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  Image,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
  TouchableOpacity,
  StatusBar,
} from "react-native";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { useSQLiteContext } from "expo-sqlite";
import { Ionicons } from "@expo/vector-icons";
import SaveImageUrl from "../../assets/download.png";
import CancelImageUrl from "../../assets/closeRed.png";
import FormProforma from "./FormProforma";
import AddProductForm from "./AddProductForm";
import ModalEditProduct from "./ModalEditProduct";
import CardBateria from "./CardBateria";
import { styles } from "../Styles/ProformaStyle";
import { styles as editStyles } from "../Styles/ProformaEditStyle";
import { formatMoney } from "../Utils/Moneda.js";
import { calcularPrecio } from "../Utils/Precio.js";
import { ProformaRepository } from "../Repository/ProformaRepository.js";
import { ConstanteRepository } from "../Repository/ConstanteRepository.js";
import useBannerStore from "../store/useBannerStore.js";

const IVA_RATE = 0.15;

const crearProformaInicial = () => ({
  tipoCompraId: "1",
  numeroProforma: 0,
  fecha: new Date(),
  clienteId: "",
  vendedorId: "",
  ivaId: "1",
  tipoPrecioId: "",
  porcentajePrecio: 0,
  observacion: "",
});

const parseFechaLocal = (value) => {
  if (!value) return new Date();
  const [y, m, d] = String(value).slice(0, 10).split("-").map(Number);
  if (!y || !m || !d) return new Date();
  return new Date(y, m - 1, d);
};

const ProformaEdit = ({ route }) => {
  const navigation = useNavigation();
  const db = useSQLiteContext();
  const { idProforma } = route.params ?? {};
  const showBanner = useBannerStore((s) => s.showBanner);

  const [proforma, setProforma] = useState(crearProformaInicial());
  const [baterias, setBaterias] = useState([]);
  const [editingBateria, setEditingBateria] = useState(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [tasaCambio, setTasaCambio] = useState(1);
  const [formResetKey, setFormResetKey] = useState(0);
  const [cargando, setCargando] = useState(true);

  useFocusEffect(
    useCallback(() => {
      let activo = true;

      const cargarDatos = async () => {
        try {
          const [data, valorTc] = await Promise.all([
            ProformaRepository.GetProformaParaEdicionAsync(db, idProforma),
            ConstanteRepository.GetValorByCodigoAsync(db, "TC"),
          ]);

          if (!activo) return;

          const tasa = Number(valorTc);
          setTasaCambio(Number.isFinite(tasa) && tasa > 0 ? tasa : 1);

          if (!data?.cabecera) {
            showBanner("error", "No se encontró la proforma");
            return;
          }

          if (data.cabecera.sincronizada) {
            showBanner("error", "No se puede editar una proforma sincronizada");
            navigation.goBack();
            return;
          }

          setProforma({
            tipoCompraId: String(data.cabecera.tipo ?? "1"),
            numeroProforma: data.cabecera.NumeroProforma ?? 0,
            fecha: parseFechaLocal(data.cabecera.fechaVenta),
            clienteId: data.cabecera.codigoCliente ?? "",
            vendedorId: data.cabecera.codigoVendedor ?? "",
            ivaId: String(data.cabecera.tipoIva ?? "1"),
            tipoPrecioId: data.cabecera.codigoListaPrecio ?? "",
            porcentajePrecio: Number(data.cabecera.porcentaje ?? 0),
            observacion: data.cabecera.Observacion ?? "",
          });
          setBaterias(
            (data.productos ?? []).map((p) => ({
              ...p,
              cantidadOriginal: p.cantidad,
            })),
          );
          setFormResetKey((k) => k + 1);
        } finally {
          if (activo) setCargando(false);
        }
      };

      if (idProforma) {
        setCargando(true);
        cargarDatos();
      } else {
        setCargando(false);
      }

      return () => {
        activo = false;
      };
    }, [db, idProforma, navigation, showBanner]),
  );

  const eliminarBateria = (codigoModelo) => {
    Alert.alert(
      "Eliminar producto",
      "¿Deseas eliminar este producto de la proforma?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: () => {
            setBaterias((prev) =>
              prev.filter((item) => item.codigoModelo !== codigoModelo),
            );
          },
        },
      ],
    );
  };

  const obtenerPrecioItem = (item) =>
    Number(item.precioVentaModificado) > 0
      ? Number(item.precioVentaModificado)
      : calcularPrecio(
          proforma.porcentajePrecio,
          item.precioVenta ?? 0,
          tasaCambio,
        );

  const subtotal = baterias.reduce(
    (acc, item) => acc + obtenerPrecioItem(item) * item.cantidad,
    0,
  );
  const base = subtotal;
  const iva = proforma.ivaId === "2" ? base * IVA_RATE : 0;
  const total = base + iva;

  const guardarProforma = () => {
    if (!proforma.clienteId) {
      showBanner("error", "Debe seleccionar un cliente");
      return;
    }
    if (!proforma.vendedorId) {
      showBanner("error", "Debe seleccionar un vendedor");
      return;
    }
    if (!proforma.tipoPrecioId) {
      showBanner("error", "Debe seleccionar un tipo de precio");
      return;
    }

    if (baterias.length == 0) {
      showBanner(
        "error",
        "Debe agregar al menos un modelo para crear la proforma",
      );
      return;
    }

    Alert.alert("Guardar proforma", "¿Deseas guardar los cambios?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Guardar",
        onPress: async () => {
          const result = await ProformaRepository.UpdateAsync(db, {
            idProforma,
            proforma,
            baterias,
            tasaCambio,
          });

          if (result.isSuccess) {
            showBanner("success", "Proforma actualizada exitosamente");
            navigation.goBack();
          } else {
            showBanner("error", result.error);
          }
        },
      },
    ]);
  };

  const cancelarProforma = () => {
    Alert.alert(
      "Cancelar edición",
      "Se perderán los cambios no guardados. ¿Deseas continuar?",
      [
        { text: "No", style: "cancel" },
        {
          text: "Sí",
          style: "destructive",
          onPress: () => {
            navigation.goBack();
          },
        },
      ],
    );
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View style={{ flex: 1 }}>
        <StatusBar barStyle="dark-content" />
        <View style={editStyles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={editStyles.headerButton}
            accessibilityLabel="Volver"
          >
            <Ionicons name="arrow-back" size={24} color="#222" />
          </TouchableOpacity>
          <View style={editStyles.headerTitle}>
            <Text style={editStyles.title}>Editar proforma</Text>
            <Text style={editStyles.subtitle}>
              Proforma N° {proforma.numeroProforma ?? "—"}
            </Text>
          </View>
        </View>

        {cargando ? (
          <View
            style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
          >
            <ActivityIndicator size="large" color="#007bff" />
          </View>
        ) : (
          <ScrollView
            keyboardShouldPersistTaps="handled"
            automaticallyAdjustKeyboardInsets={true}
          >
            <View style={styles.container}>
              <FormProforma
                proforma={proforma}
                setProforma={setProforma}
                showDatePicker={showDatePicker}
                setShowDatePicker={setShowDatePicker}
              />
              <AddProductForm
                key={formResetKey}
                baterias={baterias}
                setBaterias={setBaterias}
                tasaCambio={tasaCambio}
                porcentajePrecio={proforma.porcentajePrecio}
              />
            </View>
            <ModalEditProduct
              modalVisible={!!editingBateria}
              setModalVisible={() => setEditingBateria(null)}
              bateria={editingBateria}
              setBaterias={setBaterias}
              cantidadReservada={editingBateria?.cantidadOriginal ?? 0}
              tasaCambio={tasaCambio}
              porcentajePrecio={proforma.porcentajePrecio}
            />
            <View>
              {baterias.map((item) => (
                <CardBateria
                  key={item.codigoModelo}
                  descripcion={item.descripcion}
                  cantidad={item.cantidad}
                  codigo={item.codigo_vta}
                  precio={obtenerPrecioItem(item)}
                  garantias={item.garantias}
                  onDelete={() => eliminarBateria(item.codigoModelo)}
                  onEdit={() => setEditingBateria(item)}
                />
              ))}

              <View style={styles.summaryContainer}>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Subtotal</Text>
                  <Text style={styles.summaryValue}>
                    {formatMoney(subtotal)}
                  </Text>
                </View>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>IVA</Text>
                  <Text style={styles.summaryValue}>{formatMoney(iva)}</Text>
                </View>
                <View style={[styles.summaryRow, styles.summaryTotalRow]}>
                  <Text style={styles.summaryTotalLabel}>Total</Text>
                  <Text style={styles.summaryTotalValue}>
                    {formatMoney(total)}
                  </Text>
                </View>
              </View>

              <View style={styles.actionsRow}>
                <Pressable
                  style={({ pressed }) => [
                    styles.button,
                    pressed && styles.buttonPressed,
                  ]}
                  onPress={guardarProforma}
                >
                  <Image source={SaveImageUrl} style={styles.image} />
                  <Text style={styles.buttonText}>Guardar</Text>
                </Pressable>
                <Pressable
                  style={({ pressed }) => [
                    styles.buttonCancelar,
                    pressed && styles.buttonPressed,
                  ]}
                  onPress={cancelarProforma}
                >
                  <Image source={CancelImageUrl} style={styles.image} />
                  <Text style={styles.buttonCancelarText}>Cancelar</Text>
                </Pressable>
              </View>
            </View>
            <View style={{ height: 30 }} />
          </ScrollView>
        )}
      </View>
    </KeyboardAvoidingView>
  );
};

export default ProformaEdit;
