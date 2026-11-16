import { StyleSheet } from "react-native";
export const styles = StyleSheet.create({
  label: {
    fontSize: 16,
    marginBottom: 4,
  },
  picker: {
    height: 50,
    borderWidth: 1,
    borderColor: "#ccc",
    backgroundColor: "#fff",
  },
  input: {
    height: 40,
    margin: 12,
    borderWidth: 1,
    padding: 10,
  },
  button: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#007bff",
    borderWidth: 1,
    padding: 12,
    borderRadius: 8,
  },
  buttonCancelar: {
    backgroundColor: "#fff",
    borderColor: "#007bff",
    borderWidth: 1,
    color: "#007bff",
    padding: 12,
    borderRadius: 8,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonAgregarGarantias: {
    marginTop: 12,
    justifyContent: "center",
  },
  buttonPressed: {
    transform: [{ translateY: 3 }],
    shadowOpacity: 0.05,
    elevation: 1,
  },
  emptyMessage: {
    fontSize: 14,
    color: "#EF4444",
    paddingVertical: 12,
  },
  centeredView: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  modalView: {
    width: "85%",
    margin: 20,
    backgroundColor: "white",
    borderRadius: 20,
    padding: 20,
    alignItems: "stretch",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 5, // o el valor que prefieras
  },
});
