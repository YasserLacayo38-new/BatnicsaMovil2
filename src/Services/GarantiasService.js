import { UrlServidor, UrlGarantias } from "./config";
import { fetchWithTimeout } from "../Utils/FetchTimeout.js";
async function GetAllGarantias() {
  const response = await fetchWithTimeout(`${UrlServidor}${UrlGarantias}/`, {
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

async function GetGarantiasByDevice(device) {
  const response = await fetchWithTimeout(
    `${UrlServidor}${UrlGarantias}/bydevice?idDevice=${encodeURIComponent(device)}`,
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

export { GetAllGarantias, GetGarantiasByDevice };
