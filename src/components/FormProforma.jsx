import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  Pressable,
  Image,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useSQLiteContext } from "expo-sqlite";
import { useCallback, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { ClienteRepository } from "../Repository/ClienteRepository";
import { ListaPrecioRepository } from "../Repository/ListaPrecioRepository";
import { VendedorRepository } from "../Repository/VendedorRepository";
import { VendedoresNumProformaRepository } from "../Repository/VendedoresNumProformaRepository.js";
import { styles } from "../Styles/FormProformaStyle";
import { formatDate } from "../Utils/Fecha.js";
import DropdownComponent from "./DropdownComponent.jsx";
import useProformaStore from "../store/useProformaStore.js";
import AddObserveIcon from "../../assets/observe.png";
import ModalAddObservacion from "./ModalAddObservacion.jsx";
const FormProforma = ({ showDatePicker, setShowDatePicker }) => {
  const db = useSQLiteContext();
  const proforma = useProformaStore((s) => s.proforma);
  const setProforma = useProformaStore((s) => s.setProforma);
  const [clientes, setClientes] = useState([]);
  const [listasPrecio, setListasPrecio] = useState([]);
  const [vendedores, setVendedores] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  useFocusEffect(
    useCallback(() => {
      async function loadData() {
        const dataClientes = await ClienteRepository.GetAllAsync(db);
        const dataListaPrecio = await ListaPrecioRepository.GetAllAsync(db);
        const dataVendedores = await VendedorRepository.GetAllAsync(db);
        setClientes(dataClientes);
        setListasPrecio(dataListaPrecio);
        setVendedores(dataVendedores);
        if (dataVendedores.length > 0) {
          actualizarCampo("vendedorId", dataVendedores[0].codigoVendedor);
          const dataNumeroProforma =
            await VendedoresNumProformaRepository.GetByVendedorAsync(
              db,
              dataVendedores[0].codigoVendedor,
            );

          if (dataNumeroProforma.length > 0) {
            actualizarCampo(
              "numeroProforma",
              dataNumeroProforma[0].NumeroProforma,
            );
          }
        }
      }
      loadData();
    }, []),
  );

  const actualizarCampo = (campo, valor) => {
    setProforma((prev) => ({ ...prev, [campo]: valor }));
  };

  return (
    <>
      <View style={styles.fieldContainer}>
        <Text>No. Proforma</Text>
        <TextInput
          style={[styles.textInput, styles.textInputDisabled]}
          value={String(proforma.numeroProforma ?? "0")}
          editable={false}
        />
      </View>
      <View style={styles.fieldContainer}>
        <Text style={styles.label}>Tipo Compra: </Text>
        <Picker
          selectedValue={proforma.tipoCompraId}
          onValueChange={(value) => actualizarCampo("tipoCompraId", value)}
          style={styles.picker}
        >
          <Picker.Item label="Contado" value="1" />
          <Picker.Item label="Credito" value="2" />
        </Picker>
      </View>
      <View style={styles.fieldContainer}>
        <Text style={styles.label}>Fecha: </Text>
        <TouchableOpacity
          style={styles.dateButton}
          onPress={() => setShowDatePicker(true)}
        >
          <Text style={styles.dateButtonText}>
            {formatDate(proforma.fecha)}
          </Text>
        </TouchableOpacity>
        {showDatePicker && (
          <DateTimePicker
            value={proforma.fecha}
            mode="date"
            display="default"
            onChange={(event, selectedDate) => {
              setShowDatePicker(false);
              if (selectedDate) {
                actualizarCampo("fecha", selectedDate);
              }
            }}
          />
        )}
      </View>
      <View style={styles.fieldContainer}>
        <Text style={styles.label}>Cliente: </Text>
        <DropdownComponent
          labelField="nombreCliente"
          valueField="codigoCliente"
          data={clientes}
          value={proforma.clienteId}
          setValue={(value) => {
            actualizarCampo("clienteId", value);
          }}
        />
      </View>
      <View style={styles.fieldContainer}>
        <Text style={styles.label}>Vendedor: </Text>
        <Picker
          selectedValue={proforma.vendedorId}
          style={styles.picker}
          enabled={false}
        >
          {vendedores.map((v) => (
            <Picker.Item
              key={v.codigoVendedor}
              label={v.nombre}
              value={v.codigoVendedor}
            />
          ))}
        </Picker>
      </View>
      <View style={styles.fieldContainer}>
        <Text style={styles.label}>IVA: </Text>
        <Picker
          selectedValue={proforma.ivaId}
          onValueChange={(value) => actualizarCampo("ivaId", value)}
          style={styles.picker}
        >
          <Picker.Item label="Aplica IVA" value="2" />
          <Picker.Item label="No aplica IVA" value="1" />
        </Picker>
      </View>
      <View style={styles.fieldContainer}>
        <Text style={styles.label}>Tipo Precio: </Text>
        <Picker
          selectedValue={proforma.tipoPrecioId}
          onValueChange={(value) => {
            actualizarCampo("tipoPrecioId", value);
            const lp = listasPrecio.find((l) => l.codigoListaPrecio === value);
            actualizarCampo("porcentajePrecio", lp?.porcentaje ?? 0);
          }}
          style={styles.picker}
        >
          <Picker.Item label="-- Seleccione --" value="" />
          {listasPrecio.map((lp) => (
            <Picker.Item
              key={lp.codigoListaPrecio}
              label={lp.descripcion}
              value={lp.codigoListaPrecio}
            />
          ))}
        </Picker>
      </View>
      <View>
        <Pressable
          style={({ pressed }) => [
            styles.button,
            pressed && styles.buttonPressed,
          ]}
          onPress={() => setModalVisible(true)}
        >
          <Image source={AddObserveIcon} style={styles.image} />

          <Text style={styles.buttonText}>Agregar observacion</Text>
        </Pressable>
      </View>
      <View style={styles.fieldContainer}>
        <Text style={styles.label}></Text>
        <TextInput
          editable={false}
          style={styles.textInput}
          placeholder="BANCO FECHA MONTO "
          value={proforma.observacion}
          onChangeText={(value) => actualizarCampo("observacion", value)}
          multiline
        />
      </View>
      <ModalAddObservacion
        modalVisible={modalVisible}
        setModalVisible={setModalVisible}
        onSave={(texto) => actualizarCampo("observacion", texto)}
      />
    </>
  );
};

export default FormProforma;
