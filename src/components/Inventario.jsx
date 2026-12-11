import React, { useCallback, useState, useMemo } from "react";
import {
  View,
  Text,
  ScrollView,
  TextInput,
  Pressable,
  ActivityIndicator,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import { useSQLiteContext } from "expo-sqlite";
import { useFocusEffect } from "@react-navigation/native";
import { InventarioRepository } from "../Repository/InventarioRepository.js";
import { VendedorRepository } from "../Repository/VendedorRepository.js";
import { formatMoney } from "../Utils/Moneda.js";
import { styles } from "../Styles/InventarioStyle.js";
import { LineaRepository } from "../Repository/LineaRepository.js";

const InventarioLista = React.memo(function InventarioLista({ grupos }) {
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
              <View key={item.codigoModelo} style={styles.card}>
                <Text style={styles.cardCode}>{item.codigo_vta}</Text>
                <Text style={styles.cardDescription}>{item.descripcion}</Text>
                <Text style={styles.cardRow}>
                  Cantidad Inicial: {item.cantidadInicial}
                </Text>
                <Text style={styles.cardRow}>
                  Cantidad Actual: {item.cantidad}
                </Text>
                <Text style={styles.cardRow}>Vendidos: {item.vendidos}</Text>
                <Text style={styles.cardRow}>
                  Precio: {formatMoney(item.precioVenta)}
                </Text>
                <Text style={styles.cardRow}>
                  Disponible: {item.cantidad - item.vendidos}
                </Text>
              </View>
            ))}
          </View>
        ))}
    </ScrollView>
  );
});

const Inventario = () => {
  const db = useSQLiteContext();
  const [vendedor, setVendedor] = useState(null);
  const [modelos, setModelos] = useState([]);
  const [search, setSearch] = useState("");
  const [lineas, setLineas] = useState([]);
  const [currentLinea, setCurrentLinea] = useState("");
  const [buscando, setBuscando] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let activo = true;
      async function loadData() {
        const vendedores = await VendedorRepository.GetAllAsync(db);

        if (!activo) return;
        setVendedor(vendedores[0] ?? null);
      }

      async function cargarLineas() {
        let datalineas = await LineaRepository.GetAllAsync(db);
        if (datalineas.length == 0) {
          setLineas([]);
        }
        datalineas = [
          { codigoLinea: "00", descripcion: "TODOS" },
          ...datalineas,
        ];
        setLineas(datalineas);
        setCurrentLinea(datalineas[0].codigoLinea);
      }
      loadData();
      cargarLineas();

      return () => {
        activo = false;
      };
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
      const data = await InventarioRepository.GetInventarioConDetalleAsync(
        db,
        filtro,
      );
      setModelos(data);
    } finally {
      setBuscando(false);
    }
  };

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

  const totales = useMemo(() => {
    return modelos.reduce(
      (acc, item) => {
        const inicial = Number(item.cantidadInicial) || 0;
        const actual = Number(item.cantidad) || 0;
        acc.totalInventarioInicial += inicial;
        acc.totalCantidadActual += actual;
        return acc;
      },
      {
        totalInventarioInicial: 0,
        totalCantidadActual: 0,
      },
    );
  }, [modelos]);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Inventario</Text>
        {vendedor && (
          <Text style={styles.subtitle}>Vendedor: {vendedor.nombre}</Text>
        )}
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
          <Text style={styles.emptyText}>
            No hay inventario con el filtro seleccionado
          </Text>
        </View>
      ) : (
        <>
          <View style={{ flex: 1 }}>
            <InventarioLista grupos={grupos} />
          </View>
          <View style={styles.footer}>
            <View style={styles.footerRow}>
              <Text style={styles.footerLabel}>Total inventario inicial:</Text>
              <Text style={styles.footerValue}>
                {totales.totalInventarioInicial}
              </Text>
            </View>
            <View style={styles.footerRow}>
              <Text style={styles.footerLabel}>Total cantidad actual:</Text>
              <Text style={styles.footerValue}>
                {totales.totalCantidadActual}
              </Text>
            </View>
            <View style={styles.footerRow}>
              <Text style={styles.footerLabel}>Entradas:</Text>
              <Text style={styles.footerValue}>
                {totales.totalCantidadActual - totales.totalInventarioInicial}
              </Text>
            </View>
          </View>
        </>
      )}
    </View>
  );
};

export default Inventario;
