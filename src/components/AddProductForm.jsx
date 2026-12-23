import { View, Text, TextInput, Pressable } from "react-native";
import React, { useEffect, useState } from "react";
import { useSQLiteContext } from "expo-sqlite";
import { styles } from "../Styles/AddProductFormStyle";
import { ModeloRepository } from "../Repository/ModeloRepository";
import { InventarioRepository } from "../Repository/InventarioRepository.js";
import DropdownComponent from "./DropdownComponent.jsx";
import useBannerStore from "../store/useBannerStore.js";
import { onlyNumbers } from "../Utils/patroneRegex.js";
import { calcularPrecio } from "../Utils/Precio.js";

const AddProductForm = ({
  baterias,
  setBaterias,
  tasaCambio = 1,
  porcentajePrecio = 0,
}) => {
  const db = useSQLiteContext();
  const [modelos, setModelos] = useState([]);
  const [currentModel, setCurrentModel] = useState("");
  const [cantidad, setCantidad] = useState("");
  const [garantiasText, setGarantiasText] = useState("");
  const [cantidadDisponibleModelo, setCantidadDisponibleModelo] = useState("");
  const [precioVentaInput, setPrecioVentaInput] = useState("");
  const showBanner = useBannerStore((s) => s.showBanner);

  const cargarCantidadDisponible = async (codigoModelo) => {
    let InventarioDetalleAsync =
      await InventarioRepository.GetInventarioConDetalleAsync(
        db,
        `WHERE m.codigoModelo == '${codigoModelo}'`,
      );

    if (InventarioDetalleAsync.length > 0) {
      setCantidadDisponibleModelo(
        `${InventarioDetalleAsync[0].cantidad - InventarioDetalleAsync[0].vendidos}`,
      );
    } else {
      setCantidadDisponibleModelo("");
    }
  };

  const obtenerPrecioBaseCordobas = (precioBaseModelo) =>
    calcularPrecio(porcentajePrecio, precioBaseModelo ?? 0, tasaCambio).toFixed(
      2,
    );

  const cargarModelos = async () => {
    const dataModel = await ModeloRepository.GetAllWithLinea(db);
    if (dataModel.length == 0) {
      setModelos([]);
      setCurrentModel("");
      setCantidadDisponibleModelo("");
      setPrecioVentaInput("");
      return;
    }
    setModelos(dataModel);
    setCurrentModel(dataModel[0].codigoModelo);
    setPrecioVentaInput(
      String(obtenerPrecioBaseCordobas(dataModel[0].precioVenta)),
    );
    await cargarCantidadDisponible(dataModel[0].codigoModelo);
  };

  useEffect(() => {
    async function loadData() {
      await cargarModelos();
    }
    loadData();
  }, [db]);

  useEffect(() => {
    const modelo = modelos.find((m) => m.codigoModelo === currentModel);
    if (modelo) {
      setPrecioVentaInput(
        String(obtenerPrecioBaseCordobas(modelo.precioVenta)),
      );
    }
  }, [currentModel, porcentajePrecio, tasaCambio, modelos]);

  const modeloSeleccionado = modelos.find(
    (m) => m.codigoModelo === currentModel,
  );
  const descripcionSeleccionada = modeloSeleccionado?.descripcion ?? "";

  const cantidadNumero = Number(cantidad);

  const puedeAgregar =
    modelos.length > 0 &&
    Number.isInteger(cantidadNumero) &&
    cantidadNumero > 0;

  //Solo la linea de bateria de motos puede agregar garantias

  const garantiaRequerida =
    modeloSeleccionado?.codigoLinea == "02" ||
    modeloSeleccionado?.codigoLinea == "01";

  const limpiarDespuesDeAgregar = () => {
    setCantidad("");
    setGarantiasText("");
    setPrecioVentaInput(
      String(obtenerPrecioBaseCordobas(modeloSeleccionado?.precioVenta ?? 0)),
    );
  };

  const resetFormulario = async () => {
    setCantidad("");
    setGarantiasText("");
    setCurrentModel("");
    setModelos([]);
    setCantidadDisponibleModelo("");
    setPrecioVentaInput("");
    await cargarModelos();
  };

  const agregarProducto = () => {
    if (garantiaRequerida && garantiasText.trim() == "") {
      showBanner("error", "Debe proporcinar una garantia valida");
      return;
    }

    const precioBaseCordobas = obtenerPrecioBaseCordobas(
      modeloSeleccionado?.precioVenta ?? 0,
    );
    const precioNumero = Number(precioVentaInput);
    if (!Number.isFinite(precioNumero) || precioNumero <= 0) {
      showBanner("error", "Debe ingresar un precio de venta válido");
      return;
    }
    if (precioNumero < precioBaseCordobas) {
      showBanner(
        "error",
        "El precio de venta no puede ser menor al precio del modelo",
      );
      return;
    }

    const precioVentaModificado =
      precioNumero > precioBaseCordobas ? Number(precioNumero.toFixed(2)) : 0;

    let garantiasDigitadas = garantiasText.split(",");

    if (garantiaRequerida && cantidadNumero > 1) {
      if (garantiasDigitadas.length != cantidadNumero) {
        showBanner(
          "error",
          "Debe ingresar la cantidad de garantias igual a la cantidad de modelos, los numeros de garantias deben ir separados por coma (,) ejemplo: 123, 134",
        );
        return;
      }

      for (const g of garantiasDigitadas) {
        if (!onlyNumbers.test(g.trim())) {
          showBanner(
            "error",
            "Los numeros de garantias solo pueden ser numeros",
          );
          return;
        }
      }
    } else if (garantiaRequerida) {
      if (!onlyNumbers.test(garantiasText.trim())) {
        showBanner("error", "Los numeros de garantias solo pueden ser numeros");
        return;
      }
    }

    let CantidadDisponibleNumero = Number(cantidadDisponibleModelo);

    if (cantidadNumero > CantidadDisponibleNumero) {
      showBanner(
        "error",
        "La cantidad a vender debe ser menor a la cantidad disponible del modelo.",
      );
      return;
    }

    const yaExiste = baterias.some((b) => b.codigoModelo === currentModel);
    if (yaExiste) {
      showBanner("error", "Este modelo ya fue agregado");
      return;
    }
    const modelo = modelos.find((m) => m.codigoModelo === currentModel);

    if (!modelo) return;

    setBaterias([
      ...baterias,
      {
        codigoModelo: modelo.codigoModelo,
        codigo_vta: modelo.codigo_vta,
        descripcion: modelo.descripcion,
        precioVenta: Number(modeloSeleccionado?.precioVenta ?? 0),
        precioVentaModificado,
        cantidad: cantidadNumero,
        garantias: garantiasText,
        codigoLinea: modelo.codigoLinea,
        linea: modelo.descripcionLinea ?? "",
      },
    ]);

    limpiarDespuesDeAgregar();
  };

  return (
    <View style={styles.formContainer}>
      <Text style={styles.formTitle}>Agregar producto</Text>

      <View style={styles.fieldContainer}>
        <Text style={styles.label}>Modelo:</Text>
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
              const modelo = modelos.find((m) => m.codigoModelo === value);
              setPrecioVentaInput(
                String(obtenerPrecioBaseCordobas(modelo?.precioVenta ?? 0)),
              );
              await cargarCantidadDisponible(value);
            }}
          />
        )}
      </View>

      <View style={styles.fieldContainer}>
        <Text style={styles.label}>Descripción:</Text>
        <TextInput
          style={[styles.textInput, styles.textInputDisabled]}
          value={descripcionSeleccionada}
          editable={false}
        />
      </View>

      <View style={styles.fieldContainer}>
        <Text style={styles.label}>Precio de venta (C$):</Text>
        <TextInput
          style={styles.textInput}
          onChangeText={(text) => setPrecioVentaInput(text)}
          value={precioVentaInput}
          placeholder=""
          keyboardType="decimal-pad"
        />
      </View>

      <View style={styles.fieldContainer}>
        <Text style={styles.label}>Cantidad:</Text>
        <TextInput
          style={styles.textInput}
          onChangeText={(text) => setCantidad(text)}
          value={cantidad}
          placeholder=""
          keyboardType="numeric"
        />
      </View>

      <View style={styles.fieldContainer}>
        <Text style={styles.label}>Cantidad Disponible:</Text>
        <TextInput
          editable={false}
          style={[styles.textInput, styles.textInputDisabled]}
          value={cantidadDisponibleModelo}
          placeholder=""
        />
      </View>

      <View style={styles.fieldContainer}>
        <Text style={styles.label}>Garantías:</Text>
        <TextInput
          editable={garantiaRequerida}
          style={[
            styles.textInput,
            !garantiaRequerida && styles.textInputDisabled,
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
          <Text style={styles.buttonLabel}>Agregar</Text>
        </Pressable>
        <Pressable
          style={({ pressed }) => [
            styles.buttonCancelar,
            pressed && styles.buttonPressed,
          ]}
          onPress={resetFormulario}
        >
          <Text style={styles.buttonLabel}>Cancelar</Text>
        </Pressable>
      </View>
    </View>
  );
};

export default AddProductForm;
