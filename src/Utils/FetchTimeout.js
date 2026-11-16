const fetchWithTimeout = async (url, options = {}, timeoutMs = 30000) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    return response;
  } catch (error) {
    if (error.name === "AbortError") {
      throw new Error(
        "No se pudo conectar con el servidor. Verifique que esté disponible.",
      );
    }
    throw error;
  } finally {
    clearTimeout(timer);
  }
};

export { fetchWithTimeout };
