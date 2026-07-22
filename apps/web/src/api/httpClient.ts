import type { ApiProblem, AuthSessionDto } from "./contracts";

const API_BASE_URL = (import.meta.env.VITE_API_URL ?? "http://localhost:8080")
  .replace(/\/$/, "");
const SESSION_TOKEN_KEY = "holy-d20.auth.session";
const LEGACY_LOCAL_TOKEN_KEY = "holy-d20.auth.local";

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly fieldErrors: Record<string, string> = {},
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export function saveAuthSession(session: AuthSessionDto) {
  // Keep the short-lived access token scoped to the current tab. Spring owns
  // long-lived login through the HttpOnly refresh cookie.
  localStorage.removeItem(LEGACY_LOCAL_TOKEN_KEY);
  sessionStorage.setItem(SESSION_TOKEN_KEY, JSON.stringify(session));
}

export function readAuthSession(): AuthSessionDto | null {
  const serialized = sessionStorage.getItem(SESSION_TOKEN_KEY);

  if (!serialized) return null;

  try {
    return JSON.parse(serialized) as AuthSessionDto;
  } catch {
    clearAuthSession();
    return null;
  }
}

export function clearAuthSession() {
  sessionStorage.removeItem(SESSION_TOKEN_KEY);
  localStorage.removeItem(LEGACY_LOCAL_TOKEN_KEY);
}

type RequestOptions = RequestInit & {
  authenticated?: boolean;
};

export async function apiRequest<T>(path: string, options: RequestOptions = {}) {
  const headers = new Headers(options.headers);
  headers.set("Accept", "application/json");

  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (options.authenticated) {
    const accessToken = readAuthSession()?.accessToken;
    if (accessToken) headers.set("Authorization", `Bearer ${accessToken}`);
  }

  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
      credentials: "include",
      signal: options.signal ?? AbortSignal.timeout(12_000),
    });
  } catch (error) {
    const message =
      error instanceof DOMException && error.name === "TimeoutError"
        ? "The server took too long to respond."
        : "Could not connect to the Holy D20 server.";
    throw new ApiError(0, "NETWORK_ERROR", message);
  }

  const responseText = await response.text();
  const payload = responseText ? safelyParseJson(responseText) : undefined;

  if (!response.ok) {
    const problem = payload as Partial<ApiProblem> | undefined;
    throw new ApiError(
      response.status,
      problem?.code ?? "HTTP_ERROR",
      problem?.detail ?? "The server could not complete the request.",
      problem?.fieldErrors,
    );
  }

  return payload as T;
}

function safelyParseJson(value: string): unknown {
  try {
    return JSON.parse(value) as unknown;
  } catch {
    return undefined;
  }
}
