import {
  View,
  Text,
  Pressable,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  Alert,
} from "react-native";
import React, { useCallback, useState } from "react";
import { styles } from "../Styles/OpcionesStyles.js";
import SincornizarIcon from "../../assets/data-synchronization.png";
import DateTimePicker from "@react-native-community/datetimepicker";
import {
  SyncListaPrecio,
  SyncClientes,
  SyncModelos,
  SyncRemisiones,
  SyncVendedores,
  SyncLineas,
  SyncInventario,
} from "../Services/OperationsService.js";
import { GetAllListaPrecio } from "../Services/ListaPrecioService.js";
import { GetClientesByDevice } from "../Services/ClientesService.js";
import { GetModelosByDevice } from "../Services/ModelosService.js";
import { GetVendedorByDevice } from "../Services/VendedoresService.js";
import { GetRemisionesByDevice } from "../Services/RemisionesService.js";
import { GetNumProformasByDevice } from "../Services/NumProformasService.js";
import { EnviarProformas } from "../Services/ProformaService.js";
import { GetAllLineas } from "../Services/LineasService.js";
import { GetInventarioByDevice } from "../Services/InventarioService.js";
import { GetAllConstantes } from "../Services/ConstantesService.js";
import { IdDevice } from "../Services/config.js";
import { formatDate } from "../Utils/Fecha.js";
import { ListaPrecioRepository } from "../Repository/ListaPrecioRepository.js";
import { ModeloRepository } from "../Repository/ModeloRepository.js";
import { ClienteRepository } from "../Repository/ClienteRepository.js";
import { VendedorRepository } from "../Repository/VendedorRepository.js";
import { RemisionRepository } from "../Repository/RemisionRepository.js";
import { ProformaRepository } from "../Repository/ProformaRepository.js";
import { VendedoresNumProformaRepository } from "../Repository/VendedoresNumProformaRepository.js";
import { InventarioRepository } from "../Repository/InventarioRepository.js";
import { LineaRepository } from "../Repository/LineaRepository.js";
import { ConstanteRepository } from "../Repository/ConstanteRepository.js";
import { useSQLiteContext } from "expo-sqlite";
import { useFocusEffect } from "@react-navigation/native";
import useBannerStore from "../store/useBannerStore.js";
import * as Application from "expo-application";
const Opciones = () => {
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [sincronizando, setSincronizando] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [fecha, setFecha] = useState(() => {
    const hoy = new Date();
    return new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
  });

  const db = useSQLiteContext();
  const showBanner = useBannerStore((s) => s.showBanner);
  const [proformasSinEnviar, setProformasSinEnviar] = useState(0);

  useFocusEffect(
    useCallback(() => {
      async function loadProformas() {
        const proformas = await ProformaRepository.GetAllSinEnviarAsync(db);
        setProformasSinEnviar(proformas.length);
      }
      loadProformas();
    }, [db]),
  );

  async function SyncData() {
    try {
      await SyncListaPrecio();
      await SyncVendedores();
      await SyncClientes(IdDevice);
      await SyncLineas();
      await SyncModelos();
      await SyncRemisiones(fecha, IdDevice);
      await SyncInventario(fecha, IdDevice);

      let Constantes = await GetAllConstantes();
      let ListaPrecios = await GetAllListaPrecio();
      let Clientes = await GetClientesByDevice(IdDevice);
      let Lineas = await GetAllLineas();
      let Modelos = await GetModelosByDevice(IdDevice);
      let Vendedor = await GetVendedorByDevice(IdDevice);
      let Remisiones = await GetRemisionesByDevice(fecha, IdDevice);
      let NumProforma = await GetNumProformasByDevice(IdDevice);
      let Inventario = await GetInventarioByDevice(IdDevice);

      await ConstanteRepository.AddListAsync(db, Constantes.value);
      await ListaPrecioRepository.AddListAsync(db, ListaPrecios.value);
      await LineaRepository.AddListAsync(db, Lineas.value);
      await ModeloRepository.AddListAsync(db, Modelos.value);
      await ClienteRepository.AddListAsync(db, Clientes.value);
      await VendedorRepository.AddAsync(db, Vendedor.value);
      await RemisionRepository.AddListAsync(db, Remisiones.value);
      await VendedoresNumProformaRepository.AddListAsync(db, NumProforma.value);

      await InventarioRepository.AddListAsync(db, Inventario.value);

      showBanner("success", "Se ha sincronizado la data exitosamente");
    } catch (ex) {
      showBanner("error", ex.message);
    }
  }

  async function SendData() {
    try {
      const payload = await ProformaRepository.GetAllProformaDetalleAsync(db);
      await EnviarProformas(payload);
      await ProformaRepository.DeleteAllProformasAsync(db);
      setProformasSinEnviar(0);
      showBanner("success", "Datos enviados exitosamente");
    } catch (ex) {
      showBanner("error", ex.message);
    }
  }

  const confirmarSincronizar = () => {
    Alert.alert(
      "Sincronizar datos",
      "¿Deseas sincronizar la data desde el servidor?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Sincronizar",
          onPress: async () => {
            setSincronizando(true);
            try {
              await SyncData();
            } catch (ex) {
              showBanner("error", ex.message);
            } finally {
              setSincronizando(false);
            }
          },
        },
      ],
    );
  };

  const confirmarEnviar = () => {
    Alert.alert(
      "Enviar datos",
      "¿Deseas enviar los datos locales al servidor?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Enviar",
          onPress: async () => {
            setEnviando(true);
            try {
              await SendData();
            } catch (ex) {
              showBanner("error", ex.message);
            } finally {
              setEnviando(false);
            }
          },
        },
      ],
    );
  };

  const mostrarIdDispositivo = () => {
    const androidId = Application.getAndroidId();
    Alert.alert("Id Dispositivo", androidId);
  };

  return (
    <View style={{ flex: 1 }}>
      <ScrollView>
        <View style={styles.card}>
          <View style={styles.header}>
            <View style={styles.headerText}>
              <Text style={styles.title}>Sincronizar datos</Text>

              <Text style={styles.description}>
                Obtiene la información más reciente desde el servidor
              </Text>
            </View>
          </View>

          <View style={styles.separator} />

          <View style={styles.items}>
            <Text style={styles.item}>• Productos</Text>
            <Text style={styles.item}>• Clientes</Text>
            <Text style={styles.item}>• Precios</Text>
            <Text style={styles.item}>• Inventario</Text>
          </View>
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Fecha de remision: </Text>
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

                  if (event.type === "set" && selectedDate) {
                    setFecha(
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
              sincronizando && styles.buttonDisabled,
            ]}
            disabled={sincronizando}
            onPress={confirmarSincronizar}
          >
            {sincronizando ? (
              <>
                <ActivityIndicator color="#ffffff" />
                <Text style={styles.buttonText}>Sincronizando...</Text>
              </>
            ) : (
              <>
                <Image source={SincornizarIcon} style={styles.image} />
                <Text style={styles.buttonText}>Sincronizar datos</Text>
              </>
            )}
          </Pressable>
        </View>
        <View style={styles.card}>
          <View style={styles.header}>
            <View style={styles.headerText}>
              <Text style={styles.title}>Enviar datos</Text>

              <Text style={styles.description}>
                Envia los datos locales al servidor
              </Text>
            </View>
          </View>

          <View style={styles.separator} />
          <View>
            <Text style={styles.description}>
              Proformas sin enviar: {proformasSinEnviar}
            </Text>
            <Text style={styles.description}>
              Una vez enviados los datos se procedera a borrar los datos que se
              encuentran en este dispositivo
            </Text>
          </View>
          <View style={styles.separator} />
          <Pressable
            style={({ pressed }) => [
              styles.button,
              pressed && styles.buttonPressed,
              enviando && styles.buttonDisabled,
            ]}
            disabled={enviando}
            onPress={confirmarEnviar}
          >
            {enviando ? (
              <>
                <ActivityIndicator color="#ffffff" />
                <Text style={styles.buttonText}>Sincronizando...</Text>
              </>
            ) : (
              <>
                <Image source={SincornizarIcon} style={styles.image} />
                <Text style={styles.buttonText}>Enviar datos</Text>
              </>
            )}
          </Pressable>
        </View>
        <View style={styles.card}>
          <View style={styles.header}>
            <View style={styles.headerText}>
              <Text style={styles.title}>Dispositivo</Text>

              <Text style={styles.description}>
                Muestra el Id de este dispositivo
              </Text>
            </View>
          </View>

          <View style={styles.separator} />
          <Pressable
            style={({ pressed }) => [
              styles.button,
              pressed && styles.buttonPressed,
            ]}
            onPress={mostrarIdDispositivo}
          >
            <Text style={styles.buttonText}>Id Dispositivo</Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
};

export default Opciones;
