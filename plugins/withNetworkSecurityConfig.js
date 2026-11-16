import { withAndroidManifest, withDangerousMod } from "@expo/config-plugins";

import fs from "fs";
import path from "path";

const withNetworkSecurityConfig = (config) => {
  // Copiar rootCA.pem a Android res/raw
  config = withDangerousMod(config, [
    "android",
    async (config) => {
      const projectRoot = config.modRequest.projectRoot;
      const androidProjectRoot = config.modRequest.platformProjectRoot;

      const sourceCertificate = path.join(projectRoot, "certs", "rootCA.pem");

      const rawDirectory = path.join(
        androidProjectRoot,
        "app",
        "src",
        "main",
        "res",
        "raw",
      );

      if (!fs.existsSync(sourceCertificate)) {
        throw new Error(`No se encontró rootCA.pem en: ${sourceCertificate}`);
      }

      fs.mkdirSync(rawDirectory, { recursive: true });

      const destinationCertificate = path.join(rawDirectory, "mkcert_ca.pem");

      fs.copyFileSync(sourceCertificate, destinationCertificate);

      // Crear network_security_config.xml
      const xmlDirectory = path.join(
        androidProjectRoot,
        "app",
        "src",
        "main",
        "res",
        "xml",
      );

      fs.mkdirSync(xmlDirectory, { recursive: true });

      const networkSecurityConfig = `<?xml version="1.0" encoding="utf-8"?>
      <network-security-config>
          <domain-config>
              <domain includeSubdomains="true">192.168.10.140</domain>
              <trust-anchors>
                  <certificates src="@raw/mkcert_ca" />
              </trust-anchors>
          </domain-config>
      </network-security-config>
`;

      fs.writeFileSync(
        path.join(xmlDirectory, "network_security_config.xml"),
        networkSecurityConfig,
        "utf8",
      );

      return config;
    },
  ]);

  // Indicarle a Android que utilice network_security_config.xml
  config = withAndroidManifest(config, (config) => {
    const manifest = config.modResults.manifest;

    if (!manifest.application || manifest.application.length === 0) {
      throw new Error(
        "No se encontró el elemento application en AndroidManifest.xml",
      );
    }

    manifest.application[0]["$"]["android:networkSecurityConfig"] =
      "@xml/network_security_config";

    return config;
  });

  return config;
};

export default withNetworkSecurityConfig;
