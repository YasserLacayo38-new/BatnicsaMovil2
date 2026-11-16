import { StyleSheet } from "react-native";
export const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  text: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    marginBottom: 4,
  },
  button: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#007bff",
    padding: 12,
    borderRadius: 8,
    gap: 8,
  },
  image: {
    width: 24,
    height: 24,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "600",
    marginLeft: 8,
  },
  summaryContainer: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 8,
    marginVertical: 8,
    gap: 8,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  summaryLabel: {
    fontSize: 15,
    color: "#4B5563",
  },
  summaryValue: {
    fontSize: 15,
    color: "#1F2937",
  },
  summaryTotalRow: {
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
    paddingTop: 8,
  },
  summaryTotalLabel: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#1F2937",
  },
  summaryTotalValue: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#007bff",
  },
  actionsRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 10,
    marginHorizontal: 8,
    marginTop: 8,
  },
  buttonCancelar: {
    backgroundColor: "#fff",
    borderColor: "#EF4444",
    borderWidth: 1,
    padding: 12,
    borderRadius: 8,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  buttonCancelarText: {
    color: "#EF4444",
    fontSize: 16,
    fontWeight: "600",
  },
  buttonPressed: {
    transform: [{ translateY: 3 }],
    shadowOpacity: 0.05,
    elevation: 1,
  },
});
