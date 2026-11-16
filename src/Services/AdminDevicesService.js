import { UrlServidor, UrlAdminDevices } from "./config";
import { fetchWithTimeout } from "../Utils/FetchTimeout.js";

async function GetAllAdminDevices() {
  const response = await fetchWithTimeout(
    `${UrlServidor}${UrlAdminDevices}/`,
    {
      method: "GET",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
    },
    3000,
  );
  const json = await response.json();
  if (response.status === 400) {
    throw new Error(json?.error ?? `HTTP ${response.status}`);
  }
  return json;
}

export { GetAllAdminDevices };
