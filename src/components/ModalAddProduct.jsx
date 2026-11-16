import {
  View,
  Text,
  TextInput,
  Pressable,
  Modal,
  ScrollView,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import React, { useEffect, useState } from "react";
import { useSQLiteContext } from "expo-sqlite";
import { styles } from "../Styles/ModalAddProductStyle";
import { ModeloRepository } from "../Repository/ModeloRepository";
import { LineaRepository } from "../Repository/LineaRepository.js";
import { InventarioRepository } from "../Repository/InventarioRepository.js";
import MessageBanner from "./MessageBanner.jsx";
import DropdownComponent from "./DropdownComponent.jsx";
import useProformaStore from "../store/useProformaStore.js";
import { onlyNumbers } from "../Utils/patroneRegex.js";
const ModalAddProduct = ({ modalVisible, setModalVisible }) => {
  const db = useSQLiteContext();
  const baterias = useProformaStore((s) => s.baterias);
  const setBaterias = useProformaStore((s) => s.setBaterias);
  const [modelos, setModelos] = useState([]);
  const [lineas, setLineas] = useState([]);
  const [currentLinea, setCurrentLinea] = useState("");
  const [currentModel, setCurrentModel] = useState("");
  const [cantidad, setCantidad] = useState("");
  const [garantiasText, setGarantiasText] = useState("");
  const [bannerLocal, setBannerLocal] = useState(null);
  const [bannerLocalKey, setBannerLocalKey] = useState(0);
  const [cantidadDisponibleModelo, setcantidadDisponibleModelo] = useState("");

  const mostrarBanner = (type, message) => {
    setBannerLocal({ type, message });
    setBannerLocalKey((k) => k + 1);
  };

  const cargarModelos = async (codigoLinea) => {
    if (!codigoLinea) {
      setModelos([]);
      return;
    }
    const dataModel = await ModeloRepository.GetByLineAsync(db, codigoLinea);
    if (dataModel.length == 0) {
      setModelos([]);
      setcantidadDisponibleModelo("");
      return;
    }
    setCurrentModel(dataModel[0].codigoModelo);
    setModelos(dataModel);
    await cargarCantidadDisponible(dataModel[0].codigoModelo);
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

  const cargarLineas = async () => {
    const datalineas = await LineaRepository.GetAllAsync(db);
    if (datalineas.length == 0) {
      setLineas([]);
      return;
    }
    setLineas(datalineas);
    setCurrentLinea(datalineas[0].codigoLinea);
    await cargarModelos(datalineas[0].codigoLinea);
  };
  useEffect(() => {
    if (!modalVisible) return;
    async function loadData() {
      await cargarLineas();
    }
    loadData();
  }, [modalVisible, db]);

  const descripcionSeleccionada =
    modelos.find((m) => m.codigoModelo === currentModel)?.descripcion ?? "";

  const cantidadNumero = Number(cantidad);

  const puedeAgregar =
    modelos.length > 0 &&
    Number.isInteger(cantidadNumero) &&
    cantidadNumero > 0;

  //Solo la linea de bateria de motos puede agregar garantias

  const garantiaRequerida = currentLinea == "01";

  const agregarProducto = () => {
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

    let CantidadDisponibleNumero = Number(cantidadDisponibleModelo);

    if (cantidadNumero > CantidadDisponibleNumero) {
      mostrarBanner(
        "error",
        "La cantidad a vender debe ser menor a la cantidad disponible del modelo.",
      );
      return;
    }

    const yaExiste = baterias.some((b) => b.codigoModelo === currentModel);
    if (yaExiste) {
      mostrarBanner("error", "Este modelo ya fue agregado");
      return;
    }
    const modelo = modelos.find((m) => m.codigoModelo === currentModel);

    if (!modelo) return;

    const Linea = lineas.find((m) => m.codigoLinea === currentLinea);

    setBaterias([
      ...baterias,
      {
        codigoModelo: modelo.codigoModelo,
        codigo_vta: modelo.codigo_vta,
        descripcion: modelo.descripcion,
        precioVenta: modelo.precioVenta,
        cantidad: cantidadNumero,
        garantias: garantiasText,
        codigoLinea: modelo.codigoLinea,
        linea: Linea.descripcion,
      },
    ]);

    cerrarModal();
  };

  const cerrarModal = () => {
    setModalVisible(false);
    setCantidad("");
    setCurrentModel("");
    setCurrentLinea("");
    setGarantiasText("");
    setLineas([]);
    setBannerLocal(null);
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
            <Text> Linea: </Text>
            {lineas.length === 0 ? (
              <Text style={styles.emptyMessage}>No hay modelos .</Text>
            ) : (
              <Picker
                selectedValue={currentLinea}
                onValueChange={async (itemValue) => {
                  setCurrentLinea(itemValue);
                  await cargarModelos(itemValue);
                }}
              >
                {lineas.map((l) => (
                  <Picker.Item
                    key={l.codigoLinea}
                    label={l.descripcion}
                    value={l.codigoLinea}
                  />
                ))}
              </Picker>
            )}

            <Text>Modelo : </Text>
            {modelos.length === 0 ? (
              <Text style={styles.emptyMessage}>No hay modelos .</Text>
            ) : (
              <DropdownComponent
                labelField="codigo_vta"
                valueField="codigoModelo"
                data={modelos}
                value={currentModel}
                setValue={async (value) => {
                  setCurrentModel(value);
                  await cargarCantidadDisponible(value);
                }}
              />
            )}

            <Text>Descripción:</Text>
            <TextInput
              style={styles.input}
              value={descripcionSeleccionada}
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
              value={cantidadDisponibleModelo}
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
                !puedeAgregar && styles.buttonDisabled,
              ]}
              disabled={!puedeAgregar}
              onPress={agregarProducto}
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
              <Text style={styles.label}>cancelar</Text>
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

export default ModalAddProduct;
