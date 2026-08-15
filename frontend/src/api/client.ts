const API_BASE = import.meta.env.PROD
  ? 'https://skillgraph-vene.onrender.com/api'
  : 'http://localhost:8000/api';


interface FetchOptions extends RequestInit {
  skipAuth?: boolean;
}

export async function api<T = unknown>(
  endpoint: string,
  options: FetchOptions = {}
): Promise<T> {
  const { skipAuth = false, headers: customHeaders, ...rest } = options;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(customHeaders as Record<string, string>),
  };

  if (!skipAuth) {
    const userJson = localStorage.getItem('skillgraph_user');
    if (userJson) {
      const user = JSON.parse(userJson);
      headers['X-User-Email'] = user.email;
    }
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    headers,
    ...rest,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: 'Request failed' }));
    throw new Error(error.detail || `HTTP ${response.status}`);
  }

  return response.json();
}

export const apiGet = <T = unknown>(endpoint: string, skipAuth = false) =>
  api<T>(endpoint, { method: 'GET', skipAuth });

export const apiPost = <T = unknown>(endpoint: string, body: unknown, skipAuth = false) =>
  api<T>(endpoint, {
    method: 'POST',
    body: JSON.stringify(body),
    skipAuth,
  });

export const apiPut = <T = unknown>(endpoint: string, body: unknown) =>
  api<T>(endpoint, {
    method: 'PUT',
    body: JSON.stringify(body),
  });

export const apiDelete = <T = unknown>(endpoint: string) =>
  api<T>(endpoint, { method: 'DELETE' });
