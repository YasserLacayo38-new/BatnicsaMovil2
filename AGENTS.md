# BatNicsaMovil — Guía para agentes

## Expo HAS CHANGED

Read the exact versioned docs at https://docs.expo.dev/versions/v54.0.0/ before writing any code.

## Resumen del proyecto

App móvil Android/iOS (Expo SDK 54) para vendedores de baterías Batnicsa. Funciona **offline-first**: descarga catálogos, clientes, inventario y remisiones desde una API local, permite crear proformas en SQLite y luego enviarlas al servidor. Toda la UI y el dominio están en español.

- Expo `~54.0.37`, React Native `0.81.5`, React `19.1.0`
- **JavaScript/JSX únicamente** (no TypeScript)
- `expo-sqlite` para persistencia local, `zustand` para estado, React Navigation (native-stack)
- API base hardcodeada en `src/Services/config.js`

## Comandos

```bash
npm run lint        # ESLint (flat config). Obligatorio antes de terminar cambios
npm start           # expo start
npm run android     # expo run:android (build nativo)
npm run ios         # expo run:ios
```

No existe suite de tests ni typecheck. Verifica con `npm run lint` y prueba manual en dispositivo/emulador.

## Estructura

```
index.js                  # registerRootComponent(App)
App.js                    # SQLiteProvider (app.db) + NavigationContainer + esquema inicial
src/Main.jsx              # Verifica dispositivo admin y monta ResponsiveMenu
src/components/           # Pantallas y UI (PascalCase.jsx, default export)
src/Repository/           # Acceso a SQLite (objetos con métodos async, reciben db)
src/Services/             # Llamadas HTTP a la API (funciones, no clases)
src/Styles/               # StyleSheets por pantalla (export nombrado `styles`)
src/Utils/                # Helpers puros (fechas, moneda, regex, fetch con timeout)
src/store/                # Stores Zustand (borrador de proforma y banner global)
plugins/                  # Config plugin de Expo para network security Android
certs/rootCA.pem          # CA autofirmada requerida en build
DatabaseTemporal.sql      # Esquema de referencia SQL Server (no se ejecuta en la app)
```

## Arquitectura y flujo de datos

Capas: **componente → Repository (SQLite) → Services (HTTP) → Utils**. No pongas SQL en componentes ni `fetch` en repositorios.

- `App.js` crea el esquema con `CREATE TABLE IF NOT EXISTS`. Si cambias el esquema, actualízalo ahí (y valora migración; la app no tiene sistema de migraciones).
- `Main.jsx` obtiene `Application.getAndroidId()` y lo compara con `GET /admindevices`. Si coincide, muestra la pantalla `NumeroProforma`; si no, el flujo normal de vendedor. Si falla la red, asume no-admin.
- `ResponsiveMenu.jsx` registra **todas** las pantallas del `Stack` dos veces (layout tablet ≥768px con sidebar y layout móvil con drawer). Al agregar una pantalla, regístrala en ambos bloques y añade su ítem de menú.
- Estado de la proforma en curso: `useProformaStore` (`proforma`, `baterias`, `garantias`, acciones `setProforma`, `setBaterias`, `setGarantias`, `eliminarProducto`, `resetBorrador`). El borrador sobrevive a la navegación.
- Feedback al usuario: `useBannerStore().showBanner("success" | "error", mensaje)` para resultados; `Alert.alert` solo para confirmaciones/acciones destructivas.

### Sincronización (pantalla `Opciones.jsx`)

Descarga (`SyncData`), en este orden:
1. `POST /operations/{listaprecio,vendedores,clientes,lineas,modelos,remisiones,inventario}` (remisiones e inventario reciben `FechaRemision`/`FechaInventario` e `IdDevice`).
2. `GET /<entidad>/` o `GET /<entidad>/bydevice?...` para obtener el `value` actualizado.
3. Repositorios hacen upsert por lotes (normalmente dentro de `db.withTransactionAsync`).

Envío (`SendData`):
1. `ProformaRepository.GetAllProformaDetalleAsync` arma `{ Proformas, ProformasDetalles }`.
2. `POST /proformas/` con `EnviarProformas`.
3. `ProformaRepository.DeleteAllProformasAsync` **borra las proformas locales y descuenta cantidades de `Inventario`**. Es destructivo: no lo invoques sin envío previo exitoso.

## API HTTP

- `src/Services/config.js` define `UrlServidor = "https://192.168.10.140:5049"` y las rutas. Es una IP de LAN hardcodeada; cámbiala ahí si el servidor se mueve.
- Usa siempre `fetchWithTimeout` (`src/Utils/FetchTimeout.js`, 30 s por defecto; `/admindevices` usa 3 s). No uses `fetch` directo.
- Convención de error: si `response.status === 400`, lanza `new Error(json?.error ?? "HTTP 400")`. `EnviarProformas` también falla si `json.isSuccess === false`.
- Las respuestas de la API suelen traer `{ value: [...] }`; los servicios devuelven el JSON completo y el llamador usa `.value`.
- Envío de fechas al servidor y almacenamiento local: `YYYY-MM-DD` (`formatFechaLocal`). Las comparaciones de rango usan `substr(fecha, 1, 10)`.

## Base de datos local (SQLite)

Tablas: `Vendedor`, `ListaPrecio`, `Linea`, `Modelo`, `Cliente`, `Remision`, `RemisionDetalle`, `VendedoresNumProforma`, `Proforma`, `ProformaDetalle`, `Inventario`, `Constantes`.

Reglas de negocio importantes:
- Stock disponible = `Inventario.cantidadActual` − suma de `ProformaDetalle.cantidad` de proformas válidas (`valida = 1`). `ProformaRepository.AddAsync` valida esto y devuelve `{ isSuccess, error, IdProforma }` en lugar de lanzar.
- Borrado lógico: `Proforma.valida` y `ProformaDetalle.valida`; filtra siempre `valida = 1` en consultas de negocio.
- `sincronizada` distingue proformas pendientes de envío.
- `VendedoresNumProforma.NumeroProforma` se incrementa al guardar una proforma; el número mostrado se toma por vendedor.
- IVA: `tipoIva = 2` aplica 15 % (`IVA_RATE = 0.15` en `Proforma.jsx`). El selector actual solo ofrece "No aplica IVA".
- Listas de precio: `porcentaje` descuenta sobre el precio (`factor = 1 - porcentaje/100`).
- Dinero con `formatMoney` (`C$ 0.00`); decimales numéricos, no strings.

## Impresión / PDF

`ProformaPreviewScreen.jsx` genera HTML (con escape de valores), lo muestra en `WebView` y usa `expo-print` (`printAsync`) y `expo-sharing` (`shareAsync`). Mantén el escapado HTML al insertar datos del usuario.

## Android y seguridad de red

- El servidor usa HTTPS con certificado autofirmado. `plugins/withNetworkSecurityConfig.js` copia `certs/rootCA.pem` a `res/raw/mkcert_ca.pem`, genera `network_security_config.xml` confiando en esa CA solo para `192.168.10.140` y lo registra en `AndroidManifest.xml`.
- `certs/rootCA.pem` es obligatorio para el build; el plugin lanza error si falta.
- `android/` e `ios/` están **generados y en `.gitignore`**. No edites archivos nativos a mano; hazlo vía `app.json`, config plugins y `npx expo prebuild`. Tras cambiar plugins, `app.json` o certificados, regenera/rebuild nativo.

## Convenciones de código

- Semicorcheas obligatorias (`semi: ["error","always"]`); ESLint usa `babel-preset-expo` y reglas de React (`prop-types` y `react-in-jsx-scope` desactivadas).
- Componentes: archivo `PascalCase.jsx`, `export default`, hooks funcionales. Componentes auxiliares en `src/components`.
- Repositorios: objeto exportado con nombre (`export { XRepository }`), métodos `AddAsync`, `AddListAsync`, `GetAllAsync`, `GetBy...Async`, `Delete...Async`; el primer parámetro es `db` de `useSQLiteContext()`.
- Servicios: funciones exportadas con nombre, `Get...`/`Sync...`/`Enviar...`, un archivo por entidad en `src/Services`.
- Estilos: un archivo por pantalla en `src/Styles` con `export const styles = StyleSheet.create({...})`; no estilos inline salvo ajustes triviales (`{ flex: 1 }`).
- Textos de UI, nombres de dominio y mensajes en español.
- Reutiliza los helpers existentes (`formatDate`, `formatFechaLocal`, `formatMoney`, `onlyNumbers`, `DropdownComponent`, `MessageBanner`) antes de crear nuevos.

## Gotchas

- La app no funciona sin la API en la misma red (IP privada); considera ese contexto al depurar.
- `IdDevice` se calcula al importar `config.js` con `Application.getAndroidId()`; en web/emulador puede ser distinto al de un dispositivo real.
- `@expo/vector-icons` se importa en `ProformaPreviewScreen.jsx`, pero no aparece en `package.json`; verifica que esté instalado/resuelto antes de asumir que compila.
- `DELETE` de proformas locales también modifica inventario; respeta el orden enviar → borrar.
- No hay migraciones: cambios de esquema deben ser compatibles con bases existentes (`IF NOT EXISTS`, `ALTER TABLE` tolerante a errores o recreación controlada).

## Checklist al agregar una entidad sincronizada

1. Tabla en `App.js` (y referencia en `DatabaseTemporal.sql` si aplica).
2. Ruta en `src/Services/config.js` + método en `OperationsService` si es descarga masiva + `XService.js` para GET.
3. `XRepository.js` con upsert transaccional.
4. Integrar en `SyncData` de `Opciones.jsx` (descarga y persistencia).
5. Registrar pantalla/ítem en `ResponsiveMenu.jsx` (ambos layouts) si tiene UI.
6. `npm run lint`.
