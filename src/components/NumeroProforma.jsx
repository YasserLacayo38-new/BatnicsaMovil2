import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  TextInput,
  ScrollView,
  Pressable,
  ActivityIndicator,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import { useFocusEffect } from "@react-navigation/native";
import { GetAllVendedores } from "../Services/VendedoresService.js";
import {
  GetAllNumProformas,
  AddNumProforma,
} from "../Services/NumProformasService.js";
import useBannerStore from "../store/useBannerStore.js";
import { styles } from "../Styles/NumeroProformaStyle.js";

const NumeroProforma = () => {
  const showBanner = useBannerStore((s) => s.showBanner);
  const [numeroProforma, setNumeroProforma] = useState("");
  const [vendedorId, setVendedorId] = useState("");
  const [vendedores, setVendedores] = useState([]);
  const [numeros, setNumeros] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [guardando, setGuardando] = useState(false);

  useFocusEffect(
    useCallback(() => {
      async function loadData() {
        setCargando(true);
        try {
          const dataVendedores = await GetAllVendedores();
          const dataNumeros = await GetAllNumProformas();
          setVendedores(dataVendedores.value ?? []);
          setNumeros(dataNumeros.value ?? []);
        } finally {
          setCargando(false);
        }
      }
      loadData();
    }, []),
  );

  const guardar = async () => {
    if (numeroProforma.trim() === "" || isNaN(numeroProforma)) {
      showBanner("error", "Ingrese un número de proforma válido");
      return;
    }

    if (vendedorId === "") {
      showBanner("error", "Debe seleccionar un vendedor");
      return;
    }

    const yaRegistrado = numeros.some(
      (n) => n.codigoVendedor == vendedorId.toString(),
    );

    if (yaRegistrado) {
      showBanner(
        "error",
        "El vendedor ya tiene un número de proforma registrado",
      );
      return;
    }

    setGuardando(true);
    try {
      await AddNumProforma(parseInt(numeroProforma, 10), vendedorId);
      showBanner("success", "Número de proforma guardado exitosamente");
      const dataNumeros = await GetAllNumProformas();
      setNumeros(dataNumeros.value ?? []);
      setNumeroProforma("");
      setVendedorId("");
    } catch (error) {
      showBanner("error", error.message);
    } finally {
      setGuardando(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Numero de Proforma</Text>
        <Text style={styles.subtitle}>Registrar numero por vendedor</Text>
      </View>

      <ScrollView>
        <View style={styles.fieldContainer}>
          <Text style={styles.label}>Numero de Proforma: </Text>
          <TextInput
            style={styles.textInput}
            placeholder="Numero de Proforma"
            keyboardType="numeric"
            value={numeroProforma}
            onChangeText={setNumeroProforma}
          />
        </View>

        <View style={styles.fieldContainer}>
          <Text style={styles.label}>Vendedor: </Text>
          <Picker
            selectedValue={vendedorId}
            onValueChange={(value) => setVendedorId(value)}
            style={styles.picker}
          >
            <Picker.Item label="-- Seleccione --" value="" />
            {vendedores.map((v) => (
              <Picker.Item
                key={v.codigoVendedor}
                label={v.nombre}
                value={v.codigoVendedor}
              />
            ))}
          </Picker>
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.button,
            pressed && styles.buttonPressed,
          ]}
          onPress={guardar}
          disabled={guardando}
        >
          {guardando ? (
            <ActivityIndicator size="small" color="#ffffff" />
          ) : (
            <Text style={styles.buttonText}>Guardar</Text>
          )}
        </Pressable>

        <View style={styles.header}>
          <Text style={styles.subtitle}>Números de proforma existentes</Text>
        </View>

        {cargando ? (
          <ActivityIndicator size="small" color="#007bff" />
        ) : numeros.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>
              No hay números de proforma registrados
            </Text>
          </View>
        ) : (
          numeros.map((n) => (
            <View key={n.codigoVendedor} style={styles.item}>
              <View style={styles.content}>
                <Text style={styles.cardCode}>
                  {n.vendedor} - No: {n.numeroProforma}
                </Text>
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
};

export default NumeroProforma;
