import type {
  AuthResponse,
  CurrentUserResponse,
  LoginRequest,
  RegisterRequest,
} from "./contracts";
import { apiRequest } from "./httpClient";

export function register(request: RegisterRequest) {
  return apiRequest<AuthResponse>("/api/v1/auth/register", {
    method: "POST",
    body: JSON.stringify(request),
  });
}

export function login(request: LoginRequest) {
  return apiRequest<AuthResponse>("/api/v1/auth/login", {
    method: "POST",
    body: JSON.stringify(request),
  });
}

export function refreshSession() {
  return apiRequest<AuthResponse>("/api/v1/auth/refresh", {
    method: "POST",
  });
}

export function getCurrentUser() {
  return apiRequest<CurrentUserResponse>("/api/v1/users/me", {
    method: "GET",
    authenticated: true,
  });
}

