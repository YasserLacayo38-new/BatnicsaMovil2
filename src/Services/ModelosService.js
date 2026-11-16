import { UrlServidor, UrlModelos } from "./config";
import { fetchWithTimeout } from "../Utils/FetchTimeout.js";

async function GetAllModelos() {
  const response = await fetchWithTimeout(`${UrlServidor}${UrlModelos}/`, {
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

async function GetModelosByDevice(device) {
  const response = await fetchWithTimeout(
    `${UrlServidor}${UrlModelos}/bydevice?idDevice=${encodeURIComponent(device)}`,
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

export { GetAllModelos, GetModelosByDevice };
