export const USER_ROLES = ['Admin', 'Manager', 'Developer', 'Intern'] as const;
export const USER_STATUSES = ['Active', 'Inactive', 'Pending'] as const;

export type UserRole = (typeof USER_ROLES)[number];
export type UserStatus = (typeof USER_STATUSES)[number];

export interface User {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  department: string;
  status: UserStatus;
  phone?: string;
  createdAt: string;
  updatedAt: string;
}

export interface UserPayload {
  name: string;
  email: string;
  role: UserRole;
  department: string;
  status: UserStatus;
  phone: string;
}

export interface HealthStatus {
  success: boolean;
  status: string;
  service: string;
  storageMode: 'MongoDB' | 'In-Memory Fallback';
  mongoConnected: boolean;
  userCount: number;
  timestamp: string;
}

export interface BasicAuthCredentials {
  username: string;
  password: string;
}

export interface ApiLogEntry {
  id: string;
  timestamp: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  url: string;
  authorizationHeader?: string;
  requestBody?: unknown;
  statusCode: number;
  durationMs: number;
  responseBody: unknown;
  ok: boolean;
}
