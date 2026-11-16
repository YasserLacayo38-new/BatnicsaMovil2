import { UrlServidor, UrlProformas } from "./config";
import { fetchWithTimeout } from "../Utils/FetchTimeout.js";

async function EnviarProformas(payload) {
  const response = await fetchWithTimeout(`${UrlServidor}${UrlProformas}/`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
  const json = await response.json();
  if (response.status === 400 || json.isSuccess == false) {
    throw new Error(json?.error ?? `HTTP ${response.status}`);
  }
  return json;
}

export { EnviarProformas };
