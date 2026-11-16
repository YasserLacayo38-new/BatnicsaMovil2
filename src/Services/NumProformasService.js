import { UrlServidor, UrlNumProformas } from "./config";
import { fetchWithTimeout } from "../Utils/FetchTimeout.js";

async function GetAllNumProformas() {
  const response = await fetchWithTimeout(`${UrlServidor}${UrlNumProformas}/`, {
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

async function GetNumProformasByDevice(device) {
  const response = await fetchWithTimeout(
    `${UrlServidor}${UrlNumProformas}/bydevice?idDevice=${encodeURIComponent(device)}`,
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

async function AddNumProforma(numeroProforma, codigoVendedor) {
  const response = await fetchWithTimeout(`${UrlServidor}${UrlNumProformas}/`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      NumeroProforma: numeroProforma,
      CodigoVendedor: codigoVendedor,
    }),
  });
  const json = await response.json();
  if (response.status === 400) {
    throw new Error(json?.error ?? `HTTP ${response.status}`);
  }
  return json;
}

export { GetAllNumProformas, GetNumProformasByDevice, AddNumProforma };
