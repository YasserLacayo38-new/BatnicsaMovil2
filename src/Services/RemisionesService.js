import { UrlServidor, UrlRemisiones } from "./config";
import { formatFechaLocal } from "../Utils/Fecha";
import { fetchWithTimeout } from "../Utils/FetchTimeout.js";

async function GetAllRemisiones() {
  const response = await fetchWithTimeout(`${UrlServidor}${UrlRemisiones}/`, {
    method: "GET",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
  });
  const json = await response.json();
  if (response.status === 400) {
    throw new Error(json?.error ?? `HTTP ${response.status}`);
  }
  return json;
}

async function GetRemisionesByDevice(fechaRemision, device) {
  const fecha = formatFechaLocal(fechaRemision);
  const response = await fetchWithTimeout(
    `${UrlServidor}${UrlRemisiones}/bydevice?fechaRemision=${fecha}&idDevice=${encodeURIComponent(device)}`,
    {
      method: "GET",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
    },
  );
  const json = await response.json();
  if (response.status === 400) {
    throw new Error(json?.error ?? `HTTP ${response.status}`);
  }
  return json;
}

export { GetAllRemisiones, GetRemisionesByDevice };
