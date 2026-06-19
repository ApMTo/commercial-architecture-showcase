const API_BASE = '/api/v1';

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface ApiUser {
  id: string;
  email: string;
  role: string;
  organizationId: string | null;
}

export interface DatasetSummary {
  id: string;
  name: string;
  slug: string;
  recordCount: number;
  status: string;
}

let accessToken: string | null = null;

export function setAccessToken(token: string | null): void {
  accessToken = token;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  const response = await fetch(`${API_BASE}${path}`, { ...options, headers });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message ?? `Request failed: ${response.status}`);
  }

  if (response.status === 204) return undefined as T;
  const body = await response.json();
  return body.data ?? body;
}

export async function login(email: string, password: string) {
  const result = await request<{ user: ApiUser; tokens: AuthTokens }>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  setAccessToken(result.tokens.accessToken);
  return result;
}

export async function fetchOrganizations() {
  return request<unknown[]>('/organizations');
}

export async function fetchDatasets(organizationId: string) {
  return request<{ items: DatasetSummary[]; total: number }>(
    `/organizations/${organizationId}/datasets?limit=10`,
  );
}
