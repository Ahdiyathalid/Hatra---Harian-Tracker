const DEVICE_TOKEN_KEY = "hatra_device_crypt_token_v1";
const DEVICE_LOCK_REGISTRY_KEY = "hatra_bound_device_registry_v1";

/**
 * Menghasilkan token perangkat unik berbasis kriptografi browser & entropi layar/platform
 * untuk memastikan data pribadi terikat ketat pada 1 perangkat aktif saja.
 */
export function generateOrGetLocalDeviceToken(): string {
  if (typeof window === "undefined") return "server-ssr-token";

  let existing = window.localStorage.getItem(DEVICE_TOKEN_KEY);
  if (!existing) {
    const array = new Uint8Array(24);
    window.crypto.getRandomValues(array);
    const hex = Array.from(array, (b) => b.toString(16).padStart(2, "0")).join("");
    existing = `HTR-DEV-${hex.toUpperCase()}`;
    window.localStorage.setItem(DEVICE_TOKEN_KEY, existing);
  }
  return existing;
}

export function getDeviceReadableLabel(): string {
  if (typeof window === "undefined") return "Unknown Device";
  const ua = window.navigator.userAgent;
  if (/Android/i.test(ua)) return "Android Mobile Vault";
  if (/iPhone|iPad|iPod/i.test(ua)) return "iOS Mobile Vault";
  if (/Windows/i.test(ua)) return "Windows Desktop Vault";
  if (/Mac/i.test(ua)) return "macOS Desktop Vault";
  return "Personal Web Device";
}

/**
 * Memvalidasi apakah perangkat yang sedang mengakses cocok dengan token yang terdaftar pada profil.
 */
export function verifySingleDeviceAccess(profileDeviceToken: string): {
  authorized: boolean;
  localToken: string;
} {
  const localToken = generateOrGetLocalDeviceToken();
  return {
    authorized: localToken === profileDeviceToken,
    localToken,
  };
}

export function bindDeviceToken(token: string): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(DEVICE_TOKEN_KEY, token);
  window.localStorage.setItem(DEVICE_LOCK_REGISTRY_KEY, token);
}

export function clearDeviceSecurityTokens(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(DEVICE_TOKEN_KEY);
  window.localStorage.removeItem(DEVICE_LOCK_REGISTRY_KEY);
}
