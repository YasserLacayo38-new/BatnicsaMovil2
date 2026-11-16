import { View, Text, StyleSheet, Pressable, ScrollView } from "react-native";

export default function ListRemovible({ items = [], onRemove }) {
  return (
    <View style={styles.contenedor}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {items.map((item, index) => (
          <View key={item.numeroGarantia ?? index} style={styles.item}>
            <Text style={styles.texto}>
              TG: {item.numeroGarantia} COD: {item.codigoGarantia}
            </Text>

            <Pressable
              style={({ pressed }) => [
                styles.botonEliminar,
                pressed && styles.botonEliminarPressed,
              ]}
              hitSlop={{ top: 8, bottom: 8, left: 10, right: 10 }}
              onPress={() => onRemove(item.numeroGarantia)}
            >
              <Text style={styles.textoEliminar}>×</Text>
            </Pressable>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    borderWidth: 1,
    borderColor: "#333",
    borderRadius: 25,
    padding: 20,
    marginTop: 10,
    marginBottom: 10,
  },

  item: {
    height: 35,
    borderWidth: 1,
    borderColor: "#333",
    borderRadius: 10,
    marginBottom: 15,

    justifyContent: "center",
    alignItems: "center",

    position: "relative",
  },

  texto: {
    fontSize: 12,
  },

  botonEliminar: {
    position: "absolute",
    top: 0,
    right: 0,
    height: 35,
    width: 44,
    alignItems: "center",
    justifyContent: "center",
  },

  botonEliminarPressed: {
    transform: [{ translateY: 2 }],
  },

  textoEliminar: {
    fontSize: 26,
    fontWeight: "bold",
  },
});
