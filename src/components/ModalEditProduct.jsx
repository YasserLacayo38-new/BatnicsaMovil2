import {
  View,
  Text,
  TextInput,
  Pressable,
  Modal,
  ScrollView,
} from "react-native";
import React, { useState, useEffect } from "react";
import { useSQLiteContext } from "expo-sqlite";
import { styles } from "../Styles/ModalAddProductStyle";
import MessageBanner from "./MessageBanner.jsx";
import { InventarioRepository } from "../Repository/InventarioRepository.js";
import { onlyNumbers } from "../Utils/patroneRegex.js";

const ModalEditProduct = ({
  modalVisible,
  setModalVisible,
  bateria,
  setBaterias,
  cantidadReservada = 0,
}) => {
  const db = useSQLiteContext();
  const [cantidad, setCantidad] = useState("");
  const [garantiasText, setGarantiasText] = useState("");
  const [bannerLocal, setBannerLocal] = useState(null);
  const [bannerLocalKey, setBannerLocalKey] = useState(0);
  const [cantidadDisponibleModelo, setcantidadDisponibleModelo] = useState("");

  const mostrarBanner = (type, message) => {
    setBannerLocal({ type, message });
    setBannerLocalKey((k) => k + 1);
  };

  const cargarCantidadDisponible = async (codigoModelo) => {
    let InventarioDetalleAsync =
      await InventarioRepository.GetInventarioConDetalleAsync(
        db,
        `WHERE m.codigoModelo == '${codigoModelo}'`,
      );

    if (InventarioDetalleAsync.length > 0) {
      setcantidadDisponibleModelo(
        `${InventarioDetalleAsync[0].cantidad - InventarioDetalleAsync[0].vendidos}`,
      );
    } else {
      setcantidadDisponibleModelo("");
    }
  };

  useEffect(() => {
    if (!modalVisible || !bateria) {
      return;
    }

    async function loadData() {
      setCantidad(String(bateria.cantidad));
      setGarantiasText(bateria.garantias);
      await cargarCantidadDisponible(bateria.codigoModelo);
    }
    loadData();
  }, [modalVisible, bateria, db]);

  const cantidadNumero = Number(cantidad);
  const puedeGuardar = Number.isInteger(cantidadNumero) && cantidadNumero > 0;
  const disponibleReal =
    Number(cantidadDisponibleModelo || 0) + Number(cantidadReservada || 0);

  const garantiaRequerida =
    bateria?.codigoLinea == "02" || bateria?.codigoLinea == "01";

  const guardar = () => {
    if (!bateria) return;

    if (cantidadNumero <= 0) {
      mostrarBanner("error", "Ingrese un numero valido");
      return;
    }

    if (garantiaRequerida && garantiasText.trim() == "") {
      mostrarBanner("error", "Debe proporcinar una garantia valida");
      return;
    }

    let garantiasDigitadas = garantiasText.split(",");

    if (garantiaRequerida && cantidadNumero > 1) {
      if (garantiasDigitadas.length != cantidadNumero) {
        mostrarBanner(
          "error",
          "Debe ingresar la cantidad de garantias igual a la cantidad de modelos, los numeros de garantias deben ir separados por coma (,) ejemplo: 123, 134",
        );
        return;
      }

      for (const g of garantiasDigitadas) {
        if (!onlyNumbers.test(g.trim())) {
          mostrarBanner(
            "error",
            "Los numeros de garantias solo pueden ser numeros",
          );
          return;
        }
      }
    } else if (garantiaRequerida) {
      if (!onlyNumbers.test(garantiasText.trim())) {
        mostrarBanner(
          "error",
          "Los numeros de garantias solo pueden ser numeros",
        );
        return;
      }
    }

    if (cantidadNumero > disponibleReal) {
      mostrarBanner(
        "error",
        "La cantidad a vender debe ser menor a la cantidad disponible del modelo.",
      );
      return;
    }

    setBaterias((prev) =>
      prev.map((item) =>
        item.codigoModelo === bateria.codigoModelo
          ? { ...item, cantidad: cantidadNumero, garantias: garantiasText }
          : item,
      ),
    );

    cerrarModal();
  };

  const cerrarModal = () => {
    setModalVisible(false);
    setCantidad("");
    setBannerLocal(null);
    setGarantiasText("");
    setcantidadDisponibleModelo("");
  };

  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={modalVisible}
      onRequestClose={cerrarModal}
    >
      <ScrollView contentContainerStyle={styles.centeredView}>
        <View style={styles.modalView}>
          <View style={{ width: "100%" }}>
            <Text>Linea:</Text>
            <TextInput
              style={styles.input}
              value={bateria?.linea ?? ""}
              editable={false}
            />
            <Text>Modelo: </Text>
            <TextInput
              style={styles.input}
              value={bateria?.codigo_vta ?? ""}
              editable={false}
            />
            <Text>Descripción: </Text>
            <TextInput
              style={styles.input}
              value={bateria?.descripcion ?? ""}
              editable={false}
            />
            <Text>Cantidad: </Text>
            <TextInput
              style={styles.input}
              onChangeText={(text) => setCantidad(text)}
              value={cantidad}
              placeholder=""
              keyboardType="numeric"
            />
            <Text>Cantidad Disponible: </Text>
            <TextInput
              editable={false}
              style={[styles.input, styles.buttonDisabled]}
              value={
                cantidadDisponibleModelo === ""
                  ? ""
                  : String(disponibleReal)
              }
              placeholder=""
            />
            <Text>Garantias:</Text>
            <TextInput
              editable={garantiaRequerida}
              style={[
                styles.input,
                !garantiaRequerida && styles.buttonDisabled,
              ]}
              value={garantiasText}
              onChangeText={(value) => setGarantiasText(value)}
            />
          </View>
          <View style={styles.buttonContainer}>
            <Pressable
              style={({ pressed }) => [
                styles.button,
                pressed && styles.buttonPressed,
                !puedeGuardar && styles.buttonDisabled,
              ]}
              disabled={!puedeGuardar}
              onPress={guardar}
            >
              <Text style={styles.label}>Guardar</Text>
            </Pressable>
            <Pressable
              style={({ pressed }) => [
                styles.buttonCancelar,
                pressed && styles.buttonPressed,
              ]}
              onPress={cerrarModal}
            >
              <Text style={styles.label}>Cancelar</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
      {bannerLocal && (
        <MessageBanner
          key={bannerLocalKey}
          floating
          type={bannerLocal.type}
          message={bannerLocal.message}
          onClose={() => setBannerLocal(null)}
        />
      )}
    </Modal>
  );
};

export default ModalEditProduct;
