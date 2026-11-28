// Acepta http://host:4000 y http://host:4000/api (evita el típico /api/api).
// El backend escucha por defecto en el puerto 4000 (backend/.env -> PORT).
const DEFAULT_API_URL = "http://localhost:4000";
const REQUEST_TIMEOUT_MS = 15000;

const configuredApiUrl = (process.env.NEXT_PUBLIC_API_URL || DEFAULT_API_URL).trim().replace(/\/+$/, "");
const API_URL = /\/api$/i.test(configuredApiUrl) ? configuredApiUrl : `${configuredApiUrl}/api`;

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

interface RequestOptions extends RequestInit { token?: string | null; }

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { token, headers, signal, ...rest } = options;
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const requestHeaders = new Headers(headers);
  requestHeaders.set("Accept", "application/json");
  if (rest.body && !requestHeaders.has("Content-Type")) {
    requestHeaders.set("Content-Type", "application/json");
  }
  if (token) requestHeaders.set("Authorization", `Bearer ${token}`);

  // Evita que la interfaz se quede colgada para siempre si el backend no responde.
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  if (signal) {
    if (signal.aborted) controller.abort();
    else signal.addEventListener("abort", () => controller.abort(), { once: true });
  }

  let res: Response;
  try {
    res = await fetch(`${API_URL}${normalizedPath}`, {
      ...rest,
      headers: requestHeaders,
      cache: "no-store",
      signal: controller.signal,
    });
  } catch {
    throw new ApiError(
      `No se puede conectar con NEXORA API (${API_URL}). Comprueba que el backend esté iniciado y que NEXT_PUBLIC_API_URL sea correcta.`,
      0,
    );
  } finally {
    clearTimeout(timeout);
  }

  const isJson = res.headers.get("content-type")?.includes("application/json");
  const data = isJson ? await res.json().catch(() => null) : null;
  if (!res.ok) {
    // Token caducado o inválido: la sesión se cierra sola (AuthContext escucha este evento).
    if (res.status === 401 && token && typeof window !== "undefined") {
      window.dispatchEvent(new Event("nexora:unauthorized"));
    }
    const message = data?.message ?? (res.status === 404
      ? `Ruta no encontrada: ${normalizedPath}. Comprueba que el backend desplegado sea la versión de NEXORA.`
      : `Error ${res.status}`);
    throw new ApiError(Array.isArray(message) ? message.join(", ") : String(message), res.status);
  }
  return data as T;
}

export const api = {
  get: <T>(path: string, options?: RequestOptions) => request<T>(path, { ...options, method: "GET" }),
  patch: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>(path, { ...options, method: "PATCH", body: body === undefined ? undefined : JSON.stringify(body) }),
  put: <T>(path: string, body?: unknown, options?: RequestOptions) => request<T>(path, { ...options, method: "PUT", body: body === undefined ? undefined : JSON.stringify(body) }),
  delete: <T>(path: string, options?: RequestOptions) => request<T>(path, { ...options, method: "DELETE" }),
  post: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>(path, { ...options, method: "POST", body: body === undefined ? undefined : JSON.stringify(body) }),
};
