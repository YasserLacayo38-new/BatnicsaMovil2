import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet } from "react-native";
import ResponsiveMenu from "./components/ResponsiveMenu";
import MessageBanner from "./components/MessageBanner.jsx";
import useBannerStore from "./store/useBannerStore.js";
import * as Application from "expo-application";
import { GetAllAdminDevices } from "./Services/AdminDevicesService.js";

const Main = () => {
  const banner = useBannerStore((s) => s.banner);
  const bannerKey = useBannerStore((s) => s.bannerKey);
  const hideBanner = useBannerStore((s) => s.hideBanner);

  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const verificarDispositivo = async () => {
      try {
        const androidId = Application.getAndroidId();

        const resultado = await GetAllAdminDevices();

        const autorizado = (resultado?.value ?? []).some(
          (d) => d.idDevice === androidId,
        );

        setIsAdmin(autorizado);
      } catch {
        setIsAdmin(false);
      } finally {
        setLoading(false);
      }
    };

    verificarDispositivo();
  }, []);

  if (loading) {
    return (
      <View style={styles.container}>
        <Text>Cargardo ...</Text>
      </View>
    );
  }
  return (
    <View style={styles.container}>
      <ResponsiveMenu isAdmin={isAdmin} />

      {banner && (
        <MessageBanner
          key={bannerKey}
          floating
          type={banner.type}
          message={banner.message}
          onClose={hideBanner}
        />
      )}
    </View>
  );
};

export default Main;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
