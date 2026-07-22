export type UserRole = "PLAYER" | "GAME_MASTER" | "ADMIN";

export type UserDto = {
  id: string;
  displayName: string;
  email: string;
  roles: UserRole[];
  createdAt: string;
};

export type RegisterRequest = {
  displayName: string;
  email: string;
  password: string;
};

export type LoginRequest = {
  email: string;
  password: string;
  rememberMe: boolean;
};

export type AuthSessionDto = {
  accessToken: string;
  tokenType: "Bearer";
  expiresIn: number;
  user: UserDto;
};

export type AuthResponse = {
  data: AuthSessionDto;
};

export type CurrentUserResponse = {
  data: {
    user: UserDto;
  };
};

/**
 * Mirrors Spring's ProblemDetail response with Holy D20 extensions.
 */
export type ApiProblem = {
  type: string;
  title: string;
  status: number;
  detail: string;
  instance: string;
  code: string;
  fieldErrors?: Record<string, string>;
  timestamp: string;
};
