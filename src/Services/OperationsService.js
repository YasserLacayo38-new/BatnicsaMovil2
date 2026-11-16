import { UrlServidor, UrlOperation } from "./config";
import { formatFechaLocal } from "../Utils/Fecha.js";
import { fetchWithTimeout } from "../Utils/FetchTimeout.js";
async function SyncListaPrecio() {
  const response = await fetchWithTimeout(
    `${UrlServidor}${UrlOperation}/listaprecio`,
    {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({}),
    },
  );

  const json = await response.json();

  if (response.status === 400) {
    throw new Error(json?.error ?? `HTTP ${response.status}`);
  }
  return json;
}

async function SyncClientes(device) {
  const response = await fetchWithTimeout(
    `${UrlServidor}${UrlOperation}/clientes`,
    {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ IdDevice: device }),
    },
  );

  const json = await response.json();
  if (response.status === 400) {
    throw new Error(json?.error ?? `HTTP ${response.status}`);
  }
  return json;
}

async function SyncModelos() {
  const response = await fetchWithTimeout(
    `${UrlServidor}${UrlOperation}/modelos`,
    {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({}),
    },
  );
  const json = await response.json();
  if (response.status === 400) {
    throw new Error(json?.error ?? `HTTP ${response.status}`);
  }
  return json;
}
async function SyncVendedores() {
  const response = await fetchWithTimeout(
    `${UrlServidor}${UrlOperation}/vendedores`,
    {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({}),
    },
  );
  const json = await response.json();
  if (response.status === 400) {
    throw new Error(json?.error ?? `HTTP ${response.status}`);
  }
  return json;
}

async function SyncLineas() {
  const response = await fetchWithTimeout(
    `${UrlServidor}${UrlOperation}/lineas`,
    {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({}),
    },
  );
  const json = await response.json();
  if (response.status === 400) {
    throw new Error(json?.error ?? `HTTP ${response.status}`);
  }
  return json;
}

async function SyncRemisiones(fechaRemision, device) {
  const response = await fetchWithTimeout(
    `${UrlServidor}${UrlOperation}/remisiones`,
    {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        FechaRemision: formatFechaLocal(fechaRemision),
        IdDevice: device,
      }),
    },
  );
  const json = await response.json();
  if (response.status === 400) {
    throw new Error(json?.error ?? `HTTP ${response.status}`);
  }
  return json;
}

async function SyncInventario(fechaInventario, device) {
  const response = await fetchWithTimeout(
    `${UrlServidor}${UrlOperation}/inventario`,
    {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        FechaInventario: formatFechaLocal(fechaInventario),
        IdDevice: device,
      }),
    },
  );
  const json = await response.json();
  if (response.status === 400) {
    throw new Error(json?.error ?? `HTTP ${response.status}`);
  }
  return json;
}

export {
  SyncListaPrecio,
  SyncClientes,
  SyncModelos,
  SyncVendedores,
  SyncLineas,
  SyncRemisiones,
  SyncInventario,
};
