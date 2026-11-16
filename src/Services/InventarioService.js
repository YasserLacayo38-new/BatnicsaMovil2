import { UrlServidor, UrlInventario } from "./config";
import { fetchWithTimeout } from "../Utils/FetchTimeout.js";

async function GetInventarioByDevice(device) {
  const response = await fetchWithTimeout(
    `${UrlServidor}${UrlInventario}/bydevice?idDevice=${encodeURIComponent(device)}`,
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

export { GetInventarioByDevice };