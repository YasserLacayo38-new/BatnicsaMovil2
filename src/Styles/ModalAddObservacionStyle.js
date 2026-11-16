import { StyleSheet } from "react-native";
export const styles = StyleSheet.create({
  input: {
    height: 40,
    margin: 12,
    marginHorizontal: 0,
    borderWidth: 1,
    padding: 10,
  },
  dateButton: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    backgroundColor: "#fff",
    height: 40,
    justifyContent: "center",
    paddingHorizontal: 12,
    marginVertical: 12,
  },
  dateButtonText: {
    fontSize: 16,
    color: "#333",
  },
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#007bff",
    borderWidth: 1,
    padding: 12,
    borderRadius: 8,
  },
  buttonCancelar: {
    backgroundColor: "#fff",
    borderColor: "#007bff",
    borderWidth: 1,
    padding: 12,
    borderRadius: 8,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonPressed: {
    transform: [{ translateY: 3 }],
    shadowOpacity: 0.05,
    elevation: 1,
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  buttonCancelarText: {
    color: "#007bff",
    fontSize: 16,
    fontWeight: "600",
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
    gap: 5,
  },
});
