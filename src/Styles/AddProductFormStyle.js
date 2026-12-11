import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  formContainer: {
    width: "100%",
    backgroundColor: "white",
    borderRadius: 12,
    padding: 16,
    marginVertical: 12,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  formTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1e293b",
    marginBottom: 12,
  },
  fieldContainer: {
    marginBottom: 16,
  },
  label: {
    fontSize: 16,
    marginBottom: 4,
  },

  textInput: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    backgroundColor: "#fff",
    minHeight: 50,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 16,
    textAlignVertical: "top",
  },
  textInputDisabled: {
    backgroundColor: "#e9ecef",
    color: "#6c757d",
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
  buttonPressed: {
    transform: [{ translateY: 3 }],
    shadowOpacity: 0.05,
    elevation: 1,
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 5,
  },
  buttonLabel: {
    fontSize: 16,
    marginBottom: 4,
  },
  emptyMessage: {
    fontSize: 14,
    color: "#EF4444",
    paddingVertical: 12,
  },
});
