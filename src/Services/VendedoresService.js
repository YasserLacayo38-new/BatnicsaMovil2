import { UrlServidor, UrlVendedores } from "./config";
import { fetchWithTimeout } from "../Utils/FetchTimeout.js";

async function GetVendedorByDevice(device) {
  const response = await fetchWithTimeout(
    `${UrlServidor}${UrlVendedores}/bydevice?idDevice=${encodeURIComponent(device)}`,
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

async function GetAllVendedores() {
  const response = await fetchWithTimeout(`${UrlServidor}${UrlVendedores}/`, {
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

export { GetAllVendedores, GetVendedorByDevice };
