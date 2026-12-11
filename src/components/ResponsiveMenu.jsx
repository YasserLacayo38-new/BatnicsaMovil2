import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  useWindowDimensions,
  Modal,
  Pressable,
  //Image,
} from "react-native";
import { SafeAreaView, SafeAreaProvider } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import Proforma from "./Proforma";
import ListaProformas from "./ListaProformas";
import Remisiones from "./Remisiones";
import Clientes from "./Clientes";
import Inventario from "./Inventario";
import Modelos from "./Modelos";
import Opciones from "./Opciones";
import NumeroProforma from "./NumeroProforma";
import ProformaView from "./ProformaView";
import ProformaPreviewScreen from "./ProformaPreviewScreen";
import ProformaEdit from "./ProformaEdit";
// import ProformaIcon from "../../assets/contract.png";
//import OpcionesIcon from "../../assets/settings.png";

const Stack = createNativeStackNavigator();
const TABLET_BREAKPOINT = 768;

const ResponsiveMenu = ({ isAdmin = false }) => {
  const { width } = useWindowDimensions();
  const isTablet = width >= TABLET_BREAKPOINT;
  const navigation = useNavigation();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navigateTo = (screen) => {
    navigation.navigate(screen);
    setIsMobileMenuOpen(false);
  };

  const renderMenuItems = () => (
    <View style={styles.menuItemsContainer}>
      <Text style={styles.menuTitle}>Batnicsa</Text>

      {!isAdmin && (
        <>
          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => navigateTo("Proforma")}
          >
            {/* <Image source={ProformaIcon} style={styles.image} /> */}
            <Text style={styles.menuItemText}>Proforma</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => navigateTo("ListaProformas")}
          >
            <Text style={styles.menuItemText}>Proformas</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => navigateTo("Remisiones")}
          >
            <Text style={styles.menuItemText}>Remisiones</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => navigateTo("Inventario")}
          >
            <Text style={styles.menuItemText}>Inventario</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => navigateTo("Modelos")}
          >
            <Text style={styles.menuItemText}>Modelos</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => navigateTo("Opciones")}
          >
            {/* <Image source={OpcionesIcon} style={styles.image} /> */}
            <Text style={styles.menuItemText}>Opciones</Text>
          </TouchableOpacity>
        </>
      )}
      {isAdmin && (
        <>
          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => navigateTo("NumeroProforma")}
          >
            <Text style={styles.menuItemText}>Numero Proforma</Text>
          </TouchableOpacity>
        </>
      )}
    </View>
  );

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        {isTablet ? (
          /* --- LAYOUT TABLET (Menú lateral fijo) --- */
          <View style={styles.tabletLayout}>
            <View style={styles.sidebar}>{renderMenuItems()}</View>
            <View style={styles.content}>
              <Stack.Navigator>
                {!isAdmin && (
                  <>
                    <Stack.Screen
                      name="Proforma"
                      component={Proforma}
                      options={{ headerShown: false }}
                    />
                    <Stack.Screen
                      name="ListaProformas"
                      component={ListaProformas}
                      options={{ headerShown: false }}
                    />
                    <Stack.Screen
                      name="Remisiones"
                      component={Remisiones}
                      options={{ headerShown: false }}
                    />
                    <Stack.Screen
                      name="Clientes"
                      component={Clientes}
                      options={{ headerShown: false }}
                    />
                    <Stack.Screen
                      name="Inventario"
                      component={Inventario}
                      options={{ headerShown: false }}
                    />
                    <Stack.Screen
                      name="Modelos"
                      component={Modelos}
                      options={{ headerShown: false }}
                    />
                    <Stack.Screen
                      name="Opciones"
                      component={Opciones}
                      options={{ headerShown: false }}
                    />
                    <Stack.Screen
                      name="ProformaView"
                      component={ProformaView}
                      options={{ headerShown: false }}
                    />
                    <Stack.Screen
                      name="ProformaPreview"
                      component={ProformaPreviewScreen}
                      options={{ headerShown: false }}
                    />
                    <Stack.Screen
                      name="ProformaEdit"
                      component={ProformaEdit}
                      options={{ headerShown: false }}
                    />
                  </>
                )}
                <Stack.Screen
                  name="NumeroProforma"
                  component={NumeroProforma}
                  options={{ headerShown: false }}
                />
              </Stack.Navigator>
            </View>
          </View>
        ) : (
          /* --- LAYOUT MÓVIL (Hamburguesa + Modal/Drawer) --- */
          <View style={styles.mobileLayout}>
            {/* Header Superior con Botón Hamburguesa */}
            <View style={styles.mobileHeader}>
              <TouchableOpacity
                style={styles.hamburgerButton}
                onPress={() => setIsMobileMenuOpen(true)}
              >
                <Text style={styles.hamburgerIcon}>☰</Text>
              </TouchableOpacity>
              <Text style={styles.headerTitle}>Batnicsa </Text>
            </View>

            {/* Contenido Principal */}
            <View style={styles.content}>
              <Stack.Navigator>
                {!isAdmin && (
                  <>
                    <Stack.Screen
                      name="Proforma"
                      component={Proforma}
                      options={{ headerShown: false }}
                    />
                    <Stack.Screen
                      name="ListaProformas"
                      component={ListaProformas}
                      options={{ headerShown: false }}
                    />
                    <Stack.Screen
                      name="Remisiones"
                      component={Remisiones}
                      options={{ headerShown: false }}
                    />
                    <Stack.Screen
                      name="Clientes"
                      component={Clientes}
                      options={{ headerShown: false }}
                    />
                    <Stack.Screen
                      name="Inventario"
                      component={Inventario}
                      options={{ headerShown: false }}
                    />
                    <Stack.Screen
                      name="Modelos"
                      component={Modelos}
                      options={{ headerShown: false }}
                    />
                    <Stack.Screen
                      name="Opciones"
                      component={Opciones}
                      options={{ headerShown: false }}
                    />
                    <Stack.Screen
                      name="ProformaView"
                      component={ProformaView}
                      options={{ headerShown: false }}
                    />
                    <Stack.Screen
                      name="ProformaPreview"
                      component={ProformaPreviewScreen}
                      options={{ headerShown: false }}
                    />
                    <Stack.Screen
                      name="ProformaEdit"
                      component={ProformaEdit}
                      options={{ headerShown: false }}
                    />
                  </>
                )}
                <Stack.Screen
                  name="NumeroProforma"
                  component={NumeroProforma}
                  options={{ headerShown: false }}
                />
              </Stack.Navigator>
            </View>

            {/* Menú Desplegable (Modal) */}
            <Modal
              visible={isMobileMenuOpen}
              animationType="slide"
              transparent={true}
              onRequestClose={() => setIsMobileMenuOpen(false)}
            >
              <SafeAreaView style={styles.modalOverlay}>
                <View style={styles.mobileMenuContent}>
                  <Pressable
                    style={styles.closeButton}
                    onPress={() => setIsMobileMenuOpen(false)}
                    hitSlop={15}
                  >
                    <Text style={styles.closeButtonText}>✕</Text>
                  </Pressable>
                  {renderMenuItems()}
                </View>
              </SafeAreaView>
            </Modal>
          </View>
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

/* --- ESTILOS --- */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },

  // Layouts
  tabletLayout: {
    flex: 1,
    flexDirection: "row", // Coloca el menú y el contenido lado a lado
  },
  mobileLayout: {
    flex: 1,
  },

  // Contenido principal
  content: {
    flex: 1,
    padding: 20,
  },

  // Estilos específicos de Tablet
  sidebar: {
    width: 260, // Ancho fijo para la barra lateral
    backgroundColor: "#1e293b",
    borderRightWidth: 1,
    borderRightColor: "#334155",
  },

  // Estilos específicos de Móvil
  mobileHeader: {
    height: 60,
    backgroundColor: "#1e293b",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
  },
  hamburgerButton: {
    padding: 8,
  },
  hamburgerIcon: {
    fontSize: 24,
    color: "#ffffff",
  },
  headerTitle: {
    color: "#ffffff",
    fontSize: 18,
    fontWeight: "bold",
    marginLeft: 15,
  },

  // Modal para Móvil
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-start",
  },
  mobileMenuContent: {
    width: "80%",
    flex: 1,
    backgroundColor: "#1e293b",
    paddingTop: 10,
  },
  closeButton: {
    position: "absolute",
    top: 15,
    right: 15,
    width: 50,
    height: 50,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 10,
  },
  closeButtonText: {
    color: "#ffffff",
    fontSize: 20,
  },

  // Elementos comunes del Menú
  menuItemsContainer: {
    padding: 20,
  },
  menuTitle: {
    color: "#ffffff",
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 30,
  },
  menuItem: {
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: 8,
    marginBottom: 8,
  },
  menuItemText: {
    color: "#cbd5e1",
    fontSize: 16,
  },
  image: {
    width: 24,
    height: 24,
  },
});

export default ResponsiveMenu;
