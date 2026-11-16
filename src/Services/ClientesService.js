import { UrlServidor, UrlClientes } from "./config";
import { fetchWithTimeout } from "../Utils/FetchTimeout.js";

async function GetAllClientes() {
  const response = await fetchWithTimeout(`${UrlServidor}${UrlClientes}/`, {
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

async function GetClientesByDevice(device) {
  const response = await fetchWithTimeout(
    `${UrlServidor}${UrlClientes}/bydevice?idDevice=${encodeURIComponent(device)}`,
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

export { GetAllClientes, GetClientesByDevice };
