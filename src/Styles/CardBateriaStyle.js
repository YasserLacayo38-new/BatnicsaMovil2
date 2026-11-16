import { StyleSheet } from "react-native";
export const styles = StyleSheet.create({
  image: {
    width: 24,
    height: 24,
  },
  item: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 5,
    backgroundColor: "#fff",
    padding: 10,
    marginVertical: 8,
    marginHorizontal: 8,
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    flexShrink: 0,
  },
  buttonEdit: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 8,
  },
  buttonDelete: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 8,
  },
  title: {
    fontSize: 18,
  },
  cardDescription: {
    fontSize: 10,
    color: "#9CA3AF",
  },
});
