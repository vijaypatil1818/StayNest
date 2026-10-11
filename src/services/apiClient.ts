export const TOKEN_STORAGE_KEY = 'staynest_jwt_token';

/**
 * The server answered and rejected the request (401, 403, 409, 422, 500...).
 * Distinct from a network failure, where the request never arrived at all.
 */
export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

/**
 * True when the application itself rejected the request, as opposed to the
 * request never getting there. Write paths must surface these instead of
 * falling back to the local store, otherwise a rejected write (no permission,
 * validation failure) looks like it succeeded until the next reload.
 *
 * 502/503/504 are excluded: those come from the dev proxy or a load balancer
 * when the backend is down, which is the offline case the fallback exists for.
 */
export function isServerRejection(error: unknown): error is ApiError {
  // Authoritative application rejections are 4xx (400 Bad Request, 403 Forbidden, 404, 409 Conflict, 422).
  // 5xx (500, 502, 503, 504) indicate server crash, proxy error or backend offline, and must fall back.
  return error instanceof ApiError && error.status >= 400 && error.status < 500;
}

class ApiClient {
  private getBaseUrl(): string {
    return (import.meta as any).env?.VITE_API_BASE_URL || '';
  }

  public getToken(): string | null {
    try {
      return localStorage.getItem(TOKEN_STORAGE_KEY);
    } catch {
      return null;
    }
  }

  public setToken(token: string | null): void {
    try {
      if (token) {
        localStorage.setItem(TOKEN_STORAGE_KEY, token);
      } else {
        localStorage.removeItem(TOKEN_STORAGE_KEY);
      }
    } catch (e) {
      console.error('Failed to set token in storage', e);
    }
  }

  public clearToken(): void {
    try {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    } catch (e) {
      console.error('Failed to remove token', e);
    }
  }

  public async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${this.getBaseUrl()}${endpoint}`;
    const token = this.getToken();

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...((options.headers as Record<string, string>) || {}),
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      if (response.status === 401) {
        this.clearToken();
        window.dispatchEvent(new Event('staynest_auth_expired'));
        const errorData = await response.json().catch(() => ({ message: 'Unauthorized' }));
        throw new ApiError(401, errorData.message || 'Unauthorized authentication request');
      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: `HTTP Error ${response.status}` }));
        const message =
          errorData.message ||
          (errorData.details && errorData.details.join(', ')) ||
          `Request failed with status ${response.status}`;
        throw new ApiError(response.status, message);
      }

      if (response.status === 204) {
        return {} as T;
      }

      return await response.json();
    } catch (error: any) {
      // Re-throw so caller handles error appropriately
      throw error;
    }
  }

  public get<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'GET' });
  }

  public post<T>(endpoint: string, body?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: body ? JSON.stringify(body) : undefined,
    });
  }

  public put<T>(endpoint: string, body?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: body ? JSON.stringify(body) : undefined,
    });
  }

  public patch<T>(endpoint: string, body?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PATCH',
      body: body ? JSON.stringify(body) : undefined,
    });
  }

  public delete<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'DELETE' });
  }
}

export const apiClient = new ApiClient();
