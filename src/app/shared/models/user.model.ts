export interface User {
  id: number;
  email: string;
  fullName: string;
  role: UserRole;
}

export type UserRole = 'CUSTOMER' | 'ADMIN'; 

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  email: string;
  fullName: string;
  role: UserRole;
  id?: number;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  fullName: string;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}