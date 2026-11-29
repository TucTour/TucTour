const STORAGE_KEY = "bv_viajometro_origin_iata";

export function readSavedOriginCode(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw && raw.trim().length > 0 ? raw.trim().toUpperCase() : null;
  } catch {
    return null;
  }
}

export function saveOriginCode(code: string | null): void {
  if (typeof window === "undefined") return;
  try {
    if (!code) {
      window.localStorage.removeItem(STORAGE_KEY);
    } else {
      window.localStorage.setItem(STORAGE_KEY, code.trim().toUpperCase());
    }
  } catch {
    // Ignora falhas de storage em modo privado restrito
  }
}
