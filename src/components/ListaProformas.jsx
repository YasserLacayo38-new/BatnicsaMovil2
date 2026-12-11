import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  FlatList,
  Pressable,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Alert,
} from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { useSQLiteContext } from "expo-sqlite";
import { ProformaRepository } from "../Repository/ProformaRepository.js";
import { styles } from "../Styles/ListaProformasStyle.js";
import { formatMoney } from "../Utils/Moneda.js";
import { formatDate } from "../Utils/Fecha.js";
import DeleteImageUrl from "../../assets/trash-can.png";
import EyeIcon from "../../assets/eye.png";
import PrinterIcon from "../../assets/printer.png";
import EditImageUrl from "../../assets/pencilPng.png";
const ListaProformas = () => {
  const db = useSQLiteContext();
  const navigation = useNavigation();
  const [proformas, setProformas] = useState([]);
  const [expandedId, setExpandedId] = useState(null);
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

  const fechasRef = useRef({ fechaInicio, fechaFin });

  useEffect(() => {
    fechasRef.current = { fechaInicio, fechaFin };
  }, [fechaInicio, fechaFin]);

  const buscar = useCallback(async () => {
    setBuscando(true);
    try {
      const { fechaInicio, fechaFin } = fechasRef.current;
      const data = await ProformaRepository.GetProformasConDetalleByFechas(
        db,
        fechaInicio,
        fechaFin,
      );
      setProformas(data);
    } finally {
      setBuscando(false);
    }
  }, [db]);

  useFocusEffect(
    useCallback(() => {
      buscar();
    }, [buscar]),
  );

  const eliminarProforma = (idProforma) => {
    const proforma = proformas.find((p) => p.idProforma === idProforma);
    if (proforma?.sincronizada) return;

    Alert.alert("Eliminar proforma", "¿Deseas eliminar esta proforma?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Eliminar",
        style: "destructive",
        onPress: async () => {
          await ProformaRepository.DesactivarProformaAsync(db, idProforma);
          if (expandedId === idProforma) {
            setExpandedId(null);
          }
          setProformas((prev) =>
            prev.filter((p) => p.idProforma !== idProforma),
          );
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Proformas</Text>
        <Text style={styles.subtitle}>
          {proformas.length} {proformas.length === 1 ? "proforma" : "proformas"}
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

      {proformas.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>
            No hay proformas en el rango seleccionado
          </Text>
        </View>
      ) : (
        <FlatList
          data={proformas}
          keyExtractor={(item) => item.idProforma}
          renderItem={({ item }) => {
            const fecha = item.fechaVenta?.split("T")[0] ?? "";
            return (
              <View style={styles.item}>
                <View style={styles.content}>
                  <View style={styles.cardCodeRow}>
                    <Text style={styles.cardCode}>
                      No. {item.NumeroProforma} — {fecha}
                    </Text>
                    {item.sincronizada ? (
                      <Text style={styles.badgeSincronizada}>Enviada</Text>
                    ) : null}
                  </View>
                  <Text style={styles.cardDescription}>
                    Cliente: {item.Cliente}
                  </Text>
                  <View style={styles.cardRow}>
                    <Text style={styles.cardDescription}>
                      Vendedor: {item.Vendedor}
                    </Text>
                  </View>
                  <View style={styles.cardRow}>
                    <Text style={styles.cardDescription}>
                      Tipo precio: {item.Precio}
                    </Text>
                  </View>
                  <View style={styles.cardRow}>
                    <Text style={styles.cardDescription}>
                      Productos: {item.totalProductos}
                    </Text>
                  </View>
                  {item.Observacion ? (
                    <View style={styles.cardRow}>
                      <Text style={styles.cardDescription}>
                        Observación: {item.Observacion}
                      </Text>
                    </View>
                  ) : null}
                  <View style={styles.cardTotal}>
                    <Text style={styles.cardTotalLabel}>Total</Text>
                    <Text style={styles.cardTotalValue}>
                      {formatMoney(item.ventaTot)}
                    </Text>
                  </View>
                </View>
                <View style={styles.buttonContainer}>
                  <Pressable
                    disabled={item.sincronizada}
                    style={({ pressed }) => [
                      styles.buttonDelete,
                      pressed && styles.buttonPressed,
                      item.sincronizada && styles.buttonDeleteDisabled,
                    ]}
                    onPress={() => eliminarProforma(item.idProforma)}
                  >
                    <Image source={DeleteImageUrl} style={styles.image} />
                  </Pressable>
                  <Pressable
                    style={({ pressed }) => [
                      styles.buttonDelete,
                      pressed && styles.buttonPressed,
                    ]}
                    onPress={() =>
                      navigation.navigate("ProformaView", {
                        idProforma: item.idProforma,
                      })
                    }
                  >
                    <Image source={EyeIcon} style={styles.image} />
                  </Pressable>
                  <Pressable
                    style={({ pressed }) => [
                      styles.buttonDelete,
                      pressed && styles.buttonPressed,
                    ]}
                    onPress={() =>
                      navigation.navigate("ProformaPreview", {
                        idProforma: item.idProforma,
                      })
                    }
                  >
                    <Image source={PrinterIcon} style={styles.image} />
                  </Pressable>
                  <Pressable
                    disabled={item.sincronizada}
                    style={({ pressed }) => [
                      styles.buttonEdit,
                      pressed && styles.buttonPressed,
                      item.sincronizada && styles.buttonDeleteDisabled,
                    ]}
                    onPress={() => {
                      if (item.sincronizada) return;
                      navigation.navigate("ProformaEdit", {
                        idProforma: item.idProforma,
                      });
                    }}
                  >
                    <Image source={EditImageUrl} style={styles.image} />
                  </Pressable>
                </View>
              </View>
            );
          }}
        />
      )}
    </View>
  );
};

export default ListaProformas;
