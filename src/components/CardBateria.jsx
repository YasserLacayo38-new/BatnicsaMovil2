import { View, Text, Pressable, Image } from "react-native";
import EditImageUrl from "../../assets/pencilPng.png";
import DeleteImageUrl from "../../assets/trash-can.png";
import { styles } from "../Styles/CardBateriaStyle";
import { formatMoney } from "../Utils/Moneda.js";
const CardBateria = ({
  descripcion,
  cantidad,
  codigo,
  precio,
  garantias,
  onDelete,
  onEdit,
}) => (
  <View style={styles.item}>
    <View style={{ flex: 1 }}>
      <Text style={styles.title}>
        {codigo.length > 45 ? `${codigo.substring(0, 45)}...` : codigo}
      </Text>
      <Text style={styles.cardDescription}>
        {descripcion.length > 56
          ? `${descripcion.substring(0, 56)}...`
          : descripcion}
      </Text>
      {garantias ? (
        <Text style={styles.cardDescription}>Garantías: {garantias}</Text>
      ) : null}
      <Text style={styles.cardDescription}>
        cantidad: {cantidad} Precio: {formatMoney(precio)}
      </Text>
      <Text style={styles.cardDescription}>
        Total : {formatMoney(precio * cantidad)}
      </Text>
    </View>
    <View style={styles.buttonContainer}>
      <Pressable style={styles.buttonEdit} onPress={onEdit}>
        <Image source={EditImageUrl} style={styles.image} />
      </Pressable>
      <Pressable style={styles.buttonDelete} onPress={onDelete}>
        <Image source={DeleteImageUrl} style={styles.image} />
      </Pressable>
    </View>
  </View>
);

export default CardBateria;
