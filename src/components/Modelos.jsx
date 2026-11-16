import React, { useState, useCallback, useMemo } from "react";
import {
  View,
  Text,
  Pressable,
  Image,
  TextInput,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  ActivityIndicator,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import { useFocusEffect } from "@react-navigation/native";
import { useSQLiteContext } from "expo-sqlite";
import { ModeloRepository } from "../Repository/ModeloRepository.js";
import { LineaRepository } from "../Repository/LineaRepository.js";
import { styles } from "../Styles/ModelosStyle.js";
import EditIcon from "../../assets/pencilPng.png";
import ModalEditModelo from "./ModalEditModelo.jsx";

const ModelosLista = React.memo(function ModelosLista({ grupos, onEdit }) {
  return (
    <ScrollView>
      {Object.values(grupos)
        .sort((a, b) =>
          String(a.codigoLinea).localeCompare(String(b.codigoLinea)),
        )
        .map((grupo) => (
          <View key={grupo.codigoLinea} style={styles.section}>
            <Text style={styles.sectionTitle}>{grupo.descripcionLinea}</Text>
            {grupo.items.map((item) => (
              <View key={item.codigoModelo} style={styles.item}>
                <View style={styles.content}>
                  <Text style={styles.cardCode}>{item.codigo_vta}</Text>
                  <Text style={styles.cardDescription}>{item.descripcion}</Text>
                  <View style={styles.precioContainer}>
                    <Text style={styles.precioLabel}>Precio:</Text>
                    <Text style={styles.precioValue}>$ {item.precioVenta}</Text>
                  </View>
                </View>
                <View style={{ flexShrink: 0, marginLeft: 8 }}>
                  <Pressable
                    style={({ pressed }) => [
                      styles.buttonEditar,
                      pressed && styles.buttonPressed,
                    ]}
                    onPress={() => onEdit(item)}
                  >
                    <Image
                      source={EditIcon}
                      style={{ width: 24, height: 24 }}
                    />
                  </Pressable>
                </View>
              </View>
            ))}
          </View>
        ))}
      <View style={{ height: 40 }} />
    </ScrollView>
  );
});

const Modelos = () => {
  const db = useSQLiteContext();
  const [modelos, setModelos] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [modeloSeleccionado, setModeloSeleccionado] = useState(null);
  const [lineas, setLineas] = useState([]);
  const [currentLinea, setCurrentLinea] = useState("");
  const [search, setSearch] = useState("");
  const [buscando, setBuscando] = useState(false);

  useFocusEffect(
    useCallback(() => {
      const cargarLineas = async () => {
        let datalineas = await LineaRepository.GetAllAsync(db);
        datalineas = [
          { codigoLinea: "00", descripcion: "TODOS" },
          ...datalineas,
        ];
        setLineas(datalineas);
        setCurrentLinea(datalineas[0].codigoLinea);
      };
      cargarLineas();
    }, []),
  );

  const buscar = async () => {
    setBuscando(true);
    try {
      let filtro = "WHERE 1 = 1 ";
      if (currentLinea != "00") {
        filtro = `${filtro} AND l.codigoLinea == '${currentLinea}'`;
      }

      if (search.trim() !== "") {
        filtro = `${filtro} AND m.codigo_vta LIKE '%${search.trim()}%'`;
      }
      const data = await ModeloRepository.GetAllWithLinea(db, filtro);
      setModelos(data);
    } finally {
      setBuscando(false);
    }
  };

  const abrirModalEdicion = useCallback((modelo) => {
    setModeloSeleccionado(modelo);
    setModalVisible(true);
  }, []);

  const grupos = useMemo(() => {
    return modelos.reduce((acc, item) => {
      const codigoLinea = item.codigoLinea;
      if (!acc[codigoLinea]) {
        acc[codigoLinea] = {
          codigoLinea,
          descripcionLinea: item.descripcionLinea,
          items: [],
        };
      }
      acc[codigoLinea].items.push(item);
      return acc;
    }, {});
  }, [modelos]);

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View style={{ flex: 1 }}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.title}>Modelos</Text>
            <Text style={styles.subtitle}>
              {modelos.length} {modelos.length === 1 ? "modelo" : "modelos"}
            </Text>
          </View>
          <View>
            <Text> Linea: </Text>
            {lineas.length === 0 ? (
              <Text style={styles.emptyMessage}>No hay Lineas .</Text>
            ) : (
              <Picker
                selectedValue={currentLinea}
                onValueChange={async (itemValue) => {
                  setCurrentLinea(itemValue);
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
          </View>
          <View>
            <Text>Modelo: </Text>
            <TextInput
              style={styles.search}
              onChangeText={(text) => setSearch(text)}
              value={search}
            />
          </View>
          <Pressable
            style={({ pressed }) => [
              styles.button,
              pressed && styles.buttonPressed,
              buscando && styles.buttonDisabled,
            ]}
            disabled={buscando}
            onPress={buscar}
          >
            {buscando ? <ActivityIndicator color="#ffffff" /> : null}
            <Text style={styles.buttonText}>Buscar</Text>
          </Pressable>
          {modelos.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No hay modelos registrados</Text>
            </View>
          ) : (
            <ModelosLista grupos={grupos} onEdit={abrirModalEdicion} />
          )}
        </View>

        <ModalEditModelo
          modalVisible={modalVisible}
          setModalVisible={setModalVisible}
          modelo={modeloSeleccionado}
          onUpdated={buscar}
        />
      </View>
    </KeyboardAvoidingView>
  );
};

export default Modelos;
