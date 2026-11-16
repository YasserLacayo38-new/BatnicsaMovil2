import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Pressable,
  Image,
  ActivityIndicator,
  FlatList,
} from "react-native";
import { useSQLiteContext } from "expo-sqlite";
import { useFocusEffect } from "@react-navigation/native";

import DateTimePicker from "@react-native-community/datetimepicker";
import { RemisionRepository } from "../Repository/RemisionRepository.js";
import { styles } from "../Styles/RemisionesStyle.js";
import { formatDate } from "../Utils/Fecha.js";
import DesplegarIcon from "../../assets/down-arrow.png";
import RetraerIcon from "../../assets/arrowhead-up.png";

const Remisiones = () => {
  const db = useSQLiteContext();
  const [fechaInicio, setFechaInicio] = useState(() => {
    const hoy = new Date();
    return new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
  });
  const [fechaFin, setFechaFin] = useState(() => {
    const hoy = new Date();
    return new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
  });
  const [showDateInicio, setShowDateInicio] = useState(false);
  const [showDateFin, setShowDateFin] = useState(false);
  const [buscando, setBuscando] = useState(false);
  const [remisiones, setRemisiones] = useState([]);
  const [expandedId, setExpandedId] = useState(null);
  const [detalle, setDetalle] = useState([]);
  const [cargandoDetalle, setCargandoDetalle] = useState(false);

  const buscar = async () => {
    setBuscando(true);
    try {
      const data = await RemisionRepository.GetRemisionesConDetalleByFechas(
        db,
        fechaInicio,
        fechaFin,
      );
      setRemisiones(data);
    } finally {
      setBuscando(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      buscar();
    }, []),
  );

  const toggleExpandir = async (numcom) => {
    if (expandedId === numcom) {
      setExpandedId(null);
      setDetalle([]);
      return;
    }
    setExpandedId(numcom);
    setCargandoDetalle(true);
    const data = await RemisionRepository.GetRemisionDetalleById(db, numcom);
    setDetalle(data);
    setCargandoDetalle(false);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Remisiones</Text>
        <Text style={styles.subtitle}>
          {remisiones.length}{" "}
          {remisiones.length === 1 ? "remisión" : "remisiones"}
        </Text>
      </View>

      <View style={styles.filters}>
        <View style={styles.fieldContainer}>
          <Text style={styles.label}>Fecha inicio: </Text>
          <TouchableOpacity
            style={styles.dateButton}
            onPress={() => setShowDateInicio(true)}
          >
            <Text style={styles.dateButtonText}>{formatDate(fechaInicio)}</Text>
          </TouchableOpacity>
          {showDateInicio && (
            <DateTimePicker
              value={fechaInicio}
              mode="date"
              display="default"
              onChange={(event, selectedDate) => {
                setShowDateInicio(false);
                if (event.type === "set" && selectedDate) {
                  setFechaInicio(
                    new Date(
                      selectedDate.getFullYear(),
                      selectedDate.getMonth(),
                      selectedDate.getDate(),
                    ),
                  );
                }
              }}
            />
          )}
        </View>

        <View style={styles.fieldContainer}>
          <Text style={styles.label}>Fecha fin: </Text>
          <TouchableOpacity
            style={styles.dateButton}
            onPress={() => setShowDateFin(true)}
          >
            <Text style={styles.dateButtonText}>{formatDate(fechaFin)}</Text>
          </TouchableOpacity>
          {showDateFin && (
            <DateTimePicker
              value={fechaFin}
              mode="date"
              display="default"
              onChange={(event, selectedDate) => {
                setShowDateFin(false);
                if (event.type === "set" && selectedDate) {
                  setFechaFin(
                    new Date(
                      selectedDate.getFullYear(),
                      selectedDate.getMonth(),
                      selectedDate.getDate(),
                    ),
                  );
                }
              }}
            />
          )}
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
      </View>

      {remisiones.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>
            No hay remisiones en el rango seleccionado
          </Text>
        </View>
      ) : (
        <FlatList
          data={remisiones}
          keyExtractor={(item) => String(item.idRemision)}
          renderItem={({ item }) => {
            const fecha = item.fechaRemision?.split("T")[0] ?? "";
            return (
              <View style={styles.item}>
                <View style={styles.content}>
                  <Text style={styles.cardCode}>No. {item.idRemision}</Text>
                  <Text style={styles.cardCode}>Fecha: {fecha}</Text>
                  <Text style={styles.cardDescription}>
                    Vendedor: {item.Vendedor}
                  </Text>
                  <View style={styles.cardRow}>
                    <Text style={styles.cardDescription}>
                      Productos: {item.totalProductos}
                    </Text>
                  </View>
                  <View style={styles.cardRow}>
                    <Text style={styles.cardDescription}>
                      Cantidad: {item.totalCantidad}
                    </Text>
                  </View>
                  {expandedId === item.numcom && (
                    <View style={styles.detalleContainer}>
                      {cargandoDetalle ? (
                        <ActivityIndicator size="small" color="#007bff" />
                      ) : (
                        detalle.map((d) => (
                          <View
                            key={`${d.idRemisionDetalle}-${d.codigoModelo}`}
                            style={styles.detalleRow}
                          >
                            <Text style={styles.detalleCodigo}>
                              {d.codigo_vta}
                            </Text>
                            <Text>Cant: {d.cantidad}</Text>
                          </View>
                        ))
                      )}
                    </View>
                  )}
                </View>
                <Pressable
                  style={({ pressed }) => [
                    styles.buttonEdit,
                    pressed && styles.buttonPressed,
                  ]}
                  onPress={() => toggleExpandir(item.numcom)}
                >
                  <Image
                    source={
                      expandedId === item.numcom ? RetraerIcon : DesplegarIcon
                    }
                    style={styles.image}
                  />
                </Pressable>
              </View>
            );
          }}
        />
      )}
    </View>
  );
};

export default Remisiones;
