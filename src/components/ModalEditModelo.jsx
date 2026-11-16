import {
  View,
  Text,
  TextInput,
  Pressable,
  Modal,
  ScrollView,
} from "react-native";
import React, { useEffect, useState } from "react";
import { useSQLiteContext } from "expo-sqlite";
import { styles } from "../Styles/ModalEditModeloStyle";
import { ModeloRepository } from "../Repository/ModeloRepository.js";
import useBannerStore from "../store/useBannerStore.js";

const ModalEditModelo = ({
  modalVisible,
  setModalVisible,
  modelo,
  onUpdated,
}) => {
  const db = useSQLiteContext();
  const showBanner = useBannerStore((s) => s.showBanner);
  const [nuevoPrecio, setNuevoPrecio] = useState("");
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    if (!modalVisible) return;
    setNuevoPrecio(String(modelo?.precioVenta ?? ""));
    setGuardando(false);
  }, [modalVisible, modelo]);

  const cerrarModal = () => {
    setModalVisible(false);
    setNuevoPrecio("");
  };

  const puedeGuardar = nuevoPrecio.trim() !== "" && !guardando;

  const guardar = async () => {
    const precio = Number(nuevoPrecio);

    if (!Number.isFinite(precio)) {
      showBanner("error", "Ingrese un precio válido");
      return;
    }

    if (precio <= (modelo?.precioVenta ?? 0)) {
      showBanner("error", "El precio solo puede subir");
      return;
    }

    try {
      setGuardando(true);
      await ModeloRepository.ActualizarPrecioAsync(
        db,
        modelo.codigoModelo,
        precio,
      );
      showBanner("success", "Precio actualizado exitosamente");
      cerrarModal();
      onUpdated?.();
    } catch (error) {
      showBanner("error", error.message);
    } finally {
      setGuardando(false);
    }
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
            <Text style={styles.title}>Actualizar modelo</Text>

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Código:</Text>
              <Text style={styles.infoValue}>{modelo?.codigo_vta ?? ""}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Descripción:</Text>
              <Text style={styles.infoValue}>{modelo?.descripcion ?? ""}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Línea:</Text>
              <Text style={styles.infoValue}>
                {modelo?.descripcionLinea ?? ""}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Precio actual:</Text>
              <Text style={styles.infoValue}>$ {modelo?.precioVenta}</Text>
            </View>

            <Text style={styles.label}>Nuevo precio:</Text>
            <TextInput
              style={styles.input}
              value={nuevoPrecio}
              onChangeText={setNuevoPrecio}
              keyboardType="numeric"
              placeholder="0.00"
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
              <Text style={styles.buttonText}>
                {guardando ? "Guardando..." : "Guardar"}
              </Text>
            </Pressable>
            <Pressable
              style={({ pressed }) => [
                styles.buttonCancelar,
                pressed && styles.buttonPressed,
              ]}
              onPress={cerrarModal}
            >
              <Text style={styles.buttonCancelarText}>Cancelar</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </Modal>
  );
};

export default ModalEditModelo;
