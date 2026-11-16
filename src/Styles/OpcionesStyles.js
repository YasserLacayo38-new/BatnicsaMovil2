import { StyleSheet } from "react-native";
export const styles = StyleSheet.create({
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 18,
    marginVertical: 12,

    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 6,

    elevation: 3,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
  },

  headerText: {
    marginLeft: 14,
    flex: 1,
  },

  title: {
    fontSize: 14,
    color: "#6B7280",
    marginBottom: 6,
  },

  statusRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#22C55E",
    marginRight: 8,
  },

  status: {
    fontSize: 17,
    fontWeight: "600",
    color: "#1F2937",
  },

  separator: {
    height: 1,
    backgroundColor: "#E5E7EB",
    marginVertical: 18,
  },

  infoRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  infoLabel: {
    marginLeft: 8,
    color: "#6B7280",
    fontSize: 14,
  },

  date: {
    marginTop: 8,
    marginLeft: 26,
    fontSize: 15,
    fontWeight: "500",
    color: "#374151",
  },
  description: {
    marginTop: 4,
    fontSize: 14,
    color: "#6B7280",
    lineHeight: 20,
  },
  items: {
    marginBottom: 18,
  },

  item: {
    fontSize: 15,
    color: "#374151",
    marginBottom: 8,
  },

  button: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#007bff",
    padding: 12,
    borderRadius: 8,
    gap: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },

  buttonPressed: {
    transform: [{ translateY: 3 }],
    shadowOpacity: 0.05,
    elevation: 1,
    backgroundColor: "#0062cc",
  },

  buttonDisabled: {
    opacity: 0.7,
  },

  buttonText: {
    fontSize: 16,
    fontWeight: "600",
    marginLeft: 8,
  },
  label: {
    fontSize: 16,
    marginBottom: 4,
  },
  dateButton: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    backgroundColor: "#fff",
    height: 50,
    justifyContent: "center",
    paddingHorizontal: 12,
  },
  dateButtonText: {
    fontSize: 16,
    color: "#333",
  },
  fieldContainer: {
    marginBottom: 16,
  },
});
