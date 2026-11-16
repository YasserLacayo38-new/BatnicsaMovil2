import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  Image,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import AddImageUrl from "../../assets/add-file.png";
import SaveImageUrl from "../../assets/download.png";
import CancelImageUrl from "../../assets/closeRed.png";
import FormProforma from "./FormProforma";
import ModalAddProduct from "./ModalAddProduct";
import ModalEditProduct from "./ModalEditProduct";
import { styles } from "../Styles/ProformaStyle";
import CardBateria from "./CardBateria";
import { formatMoney } from "../Utils/Moneda.js";
import { calcularPrecio } from "../Utils/Precio.js";
import { useSQLiteContext } from "expo-sqlite";
import { ProformaRepository } from "../Repository/ProformaRepository.js";
import { VendedoresNumProformaRepository } from "../Repository/VendedoresNumProformaRepository.js";
import { ConstanteRepository } from "../Repository/ConstanteRepository.js";
import useBannerStore from "../store/useBannerStore.js";
import useProformaStore from "../store/useProformaStore.js";

let IVA_RATE = 0;

const Proforma = () => {
  const db = useSQLiteContext();
  const showBanner = useBannerStore((s) => s.showBanner);
  const proforma = useProformaStore((s) => s.proforma);
  const baterias = useProformaStore((s) => s.baterias);
  const garantias = useProformaStore((s) => s.garantias);
  const eliminarProducto = useProformaStore((s) => s.eliminarProducto);
  const resetBorrador = useProformaStore((s) => s.resetBorrador);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingBateria, setEditingBateria] = useState(null);
  const [tasaCambio, setTasaCambio] = useState(1);

  useFocusEffect(
    useCallback(() => {
      let activo = true;

      const cargarTasaCambio = async () => {
        const valor = await ConstanteRepository.GetValorByCodigoAsync(db, "TC");
        const IvaCadena = await ConstanteRepository.GetValorByCodigoAsync(
          db,
          "IVA",
        );
        const tasa = Number(valor);
        IVA_RATE = Number(IvaCadena);
        if (activo) {
          setTasaCambio(Number.isFinite(tasa) && tasa > 0 ? tasa : 1);
        }
      };

      cargarTasaCambio();

      return () => {
        activo = false;
      };
    }, [db]),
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
            eliminarProducto(codigoModelo);
          },
        },
      ],
    );
  };

  const subtotal = baterias.reduce(
    (acc, item) =>
      acc +
      calcularPrecio(
        proforma.porcentajePrecio,
        item.precioVenta ?? 0,
        tasaCambio,
      ) *
        item.cantidad,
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

    Alert.alert("Guardar proforma", "¿Deseas guardar esta proforma?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Guardar",
        onPress: async () => {
          const result = await ProformaRepository.AddAsync(db, {
            proforma,
            baterias,
            garantias,
            tasaCambio,
          });

          if (result.isSuccess) {
            showBanner("success", "Proforma guardada exitosamente");
            const dataNumeroProforma =
              await VendedoresNumProformaRepository.GetByVendedorAsync(
                db,
                proforma.vendedorId,
              );
            const nuevoNumero =
              dataNumeroProforma.length > 0
                ? dataNumeroProforma[0].NumeroProforma
                : 1;
            resetBorrador(nuevoNumero);
            setEditingBateria(null);
            setModalVisible(false);
          } else {
            showBanner("error", result.error);
          }
        },
      },
    ]);
  };

  const cancelarProforma = () => {
    Alert.alert(
      "Cancelar proforma",
      "Se perderán los datos ingresados. ¿Deseas continuar?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Confirmar",
          style: "destructive",
          onPress: () => {
            resetBorrador();
            setEditingBateria(null);
            setModalVisible(false);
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
      <View>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          automaticallyAdjustKeyboardInsets={true}
        >
          <View style={styles.container}>
            <Text style={styles.text}> Proforma </Text>

            <FormProforma
              showDatePicker={showDatePicker}
              setShowDatePicker={setShowDatePicker}
            />
            <View>
              <Pressable
                style={({ pressed }) => [
                  styles.button,
                  pressed && styles.buttonPressed,
                ]}
                onPress={() => setModalVisible(true)}
              >
                <Image source={AddImageUrl} style={styles.image} />

                <Text style={styles.buttonText}>Agregar producto</Text>
              </Pressable>
            </View>
          </View>
          <ModalAddProduct
            modalVisible={modalVisible}
            setModalVisible={setModalVisible}
          />
          <ModalEditProduct
            modalVisible={!!editingBateria}
            setModalVisible={() => setEditingBateria(null)}
            bateria={editingBateria}
          />
          <View>
            {baterias.map((item) => (
              <CardBateria
                key={item.codigoModelo}
                descripcion={item.descripcion}
                cantidad={item.cantidad}
                codigo={item.codigo_vta}
                precio={calcularPrecio(
                  proforma.porcentajePrecio,
                  item.precioVenta ?? 0,
                  tasaCambio,
                )}
                garantias={item.garantias}
                onDelete={() => eliminarBateria(item.codigoModelo)}
                onEdit={() => setEditingBateria(item)}
              />
            ))}

            <View style={styles.summaryContainer}>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Subtotal</Text>
                <Text style={styles.summaryValue}>{formatMoney(subtotal)}</Text>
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
      </View>
    </KeyboardAvoidingView>
  );
};

export default Proforma;
