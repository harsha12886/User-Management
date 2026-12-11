import type {
  ApiLogEntry,
  BasicAuthCredentials,
  HealthStatus,
  User,
  UserPayload,
} from '@/types/user';

export class ApiError extends Error {
  status: number;
  payload: unknown;

  constructor(status: number, message: string, payload: unknown) {
    super(message);
    this.status = status;
    this.payload = payload;
  }
}

export function encodeBasicAuth(credentials: BasicAuthCredentials): string {
  const raw = `${credentials.username}:${credentials.password}`;
  const bytes = new TextEncoder().encode(raw);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return `Basic ${btoa(binary)}`;
}

interface RequestOptions {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  url: string;
  credentials?: BasicAuthCredentials;
  body?: unknown;
  onLog?: (entry: ApiLogEntry) => void;
}

async function apiRequest<T>({
  method,
  url,
  credentials,
  body,
  onLog,
}: RequestOptions): Promise<T> {
  const headers: Record<string, string> = {};
  let authorizationHeader: string | undefined;

  if (credentials) {
    authorizationHeader = encodeBasicAuth(credentials);
    headers.Authorization = authorizationHeader;
  }

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  const startedAt = performance.now();
  let statusCode = 0;
  let responseBody: unknown = null;

  try {
    const response = await fetch(url, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });

    statusCode = response.status;
    const text = await response.text();
    try {
      responseBody = text ? JSON.parse(text) : {};
    } catch {
      responseBody = { raw: text };
    }

    const durationMs = Math.round(performance.now() - startedAt);

    if (onLog) {
      onLog({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        timestamp: new Date().toISOString(),
        method,
        url,
        authorizationHeader,
        requestBody: body,
        statusCode,
        durationMs,
        responseBody,
        ok: response.ok,
      });
    }

    if (!response.ok) {
      const errMsg =
        typeof responseBody === 'object' &&
        responseBody !== null &&
        'message' in responseBody &&
        typeof (responseBody as { message?: unknown }).message === 'string'
          ? (responseBody as { message: string }).message
          : `Request failed with status ${response.status}`;

      throw new ApiError(response.status, errMsg, responseBody);
    }

    return responseBody as T;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    const durationMs = Math.round(performance.now() - startedAt);
    const networkPayload = {
      success: false,
      error: 'Network Error',
      message: error instanceof Error ? error.message : 'Unable to reach backend API',
    };

    if (onLog) {
      onLog({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        timestamp: new Date().toISOString(),
        method,
        url,
        authorizationHeader,
        requestBody: body,
        statusCode: 0,
        durationMs,
        responseBody: networkPayload,
        ok: false,
      });
    }

    throw new ApiError(0, networkPayload.message, networkPayload);
  }
}

export async function fetchHealth(onLog?: (entry: ApiLogEntry) => void): Promise<HealthStatus> {
  return apiRequest<HealthStatus>({
    method: 'GET',
    url: '/api/health',
    onLog,
  });
}

export interface UserQueryFilters {
  search?: string;
  role?: string;
  status?: string;
}

export async function listUsers(
  credentials: BasicAuthCredentials,
  filters: UserQueryFilters,
  onLog?: (entry: ApiLogEntry) => void
): Promise<{ success: boolean; count: number; storageMode: string; data: User[] }> {
  const params = new URLSearchParams();
  if (filters.search?.trim()) params.set('search', filters.search.trim());
  if (filters.role && filters.role !== 'All') params.set('role', filters.role);
  if (filters.status && filters.status !== 'All') params.set('status', filters.status);

  const qs = params.toString();
  const url = qs ? `/api/users?${qs}` : '/api/users';

  return apiRequest({
    method: 'GET',
    url,
    credentials,
    onLog,
  });
}

export async function createUser(
  credentials: BasicAuthCredentials,
  payload: UserPayload,
  onLog?: (entry: ApiLogEntry) => void
): Promise<{ success: boolean; message: string; data: User }> {
  return apiRequest({
    method: 'POST',
    url: '/api/users',
    credentials,
    body: payload,
    onLog,
  });
}

export async function updateUser(
  credentials: BasicAuthCredentials,
  id: string,
  payload: Partial<UserPayload>,
  onLog?: (entry: ApiLogEntry) => void
): Promise<{ success: boolean; message: string; data: User }> {
  return apiRequest({
    method: 'PUT',
    url: `/api/users/${id}`,
    credentials,
    body: payload,
    onLog,
  });
}

export async function deleteUser(
  credentials: BasicAuthCredentials,
  id: string,
  onLog?: (entry: ApiLogEntry) => void
): Promise<{ success: boolean; message: string; data: User }> {
  return apiRequest({
    method: 'DELETE',
    url: `/api/users/${id}`,
    credentials,
    onLog,
  });
}
