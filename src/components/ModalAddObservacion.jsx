import {
  View,
  Text,
  TextInput,
  Pressable,
  Modal,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import React, { useEffect, useState } from "react";
import DateTimePicker from "@react-native-community/datetimepicker";
import { styles } from "../Styles/ModalAddObservacionStyle";
import { formatDate } from "../Utils/Fecha.js";

const ModalAddObservacion = ({ modalVisible, setModalVisible, onSave }) => {
  const [banco, setBanco] = useState("");
  const [monto, setMonto] = useState("");
  const [fecha, setFecha] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);

  useEffect(() => {
    if (!modalVisible) return;
    setBanco("");
    setMonto("");
    setFecha(new Date());
    setShowDatePicker(false);
  }, [modalVisible]);

  const puedeGuardar = banco.trim() !== "" && monto.trim() !== "";

  const cerrarModal = () => {
    setModalVisible(false);
    setBanco("");
    setMonto("");
    setFecha(new Date());
    setShowDatePicker(false);
  };

  const guardar = () => {
    const texto = `BANCO: ${banco.trim()}, FECHA: ${formatDate(
      fecha,
    )}, MONTO: ${monto.trim()}`;
    onSave(texto);
    cerrarModal();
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
            <Text>Banco:</Text>
            <TextInput
              style={styles.input}
              value={banco}
              onChangeText={(value) => setBanco(value)}
            />
            <Text>Fecha:</Text>
            <TouchableOpacity
              style={styles.dateButton}
              onPress={() => setShowDatePicker(true)}
            >
              <Text style={styles.dateButtonText}>{formatDate(fecha)}</Text>
            </TouchableOpacity>
            {showDatePicker && (
              <DateTimePicker
                value={fecha}
                mode="date"
                display="default"
                onChange={(event, selectedDate) => {
                  setShowDatePicker(false);
                  if (selectedDate) {
                    setFecha(selectedDate);
                  }
                }}
              />
            )}
            <Text>Monto:</Text>
            <TextInput
              style={styles.input}
              value={monto}
              onChangeText={(value) => setMonto(value)}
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
              <Text style={styles.buttonText}>Guardar</Text>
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

export default ModalAddObservacion;
