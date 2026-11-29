import { clearToken, getToken, setToken } from "./tokenStorage";

const BASE_URL = "/api/v1";
const REFRESH_ENDPOINT = "/auth/refresh";

interface RefreshResponse {
    token: string;
}

class ApiClient {
    private refreshRequest: Promise<boolean> | null = null;
    private sessionExpiredHandler: () => void = () => {};

    onSessionExpired(handler: () => void) {
        this.sessionExpiredHandler = handler;
    }

    refreshSession(): Promise<boolean> {
        this.refreshRequest ??= this.requestNewToken().finally(() => {
            this.refreshRequest = null;
        });
        return this.refreshRequest;
    }

    private async requestNewToken(): Promise<boolean> {
        const response = await this.send("POST", REFRESH_ENDPOINT);
        if (response.ok) {
            const body: RefreshResponse = await response.json();
            setToken(body.token);
            return true;
        }

        if (response.status === 401) {
            clearToken();
            this.sessionExpiredHandler();
        }
        return false;
    }

    private send(method: string, endpoint: string, data?: unknown): Promise<Response> {
        const headers: Record<string, string> = {
            "Content-Type": "application/json",
        };

        const token = getToken();
        if (token) {
            headers["Authorization"] = `Bearer ${token}`;
        }

        return fetch(`${BASE_URL}${endpoint}`, {
            method,
            headers,
            body: data ? JSON.stringify(data) : undefined,
        });
    }

    private async request<T>(method: string, endpoint: string, data?: unknown): Promise<T> {
        let response = await this.send(method, endpoint, data);

        if (response.status === 401 && getToken() && await this.refreshSession()) {
            response = await this.send(method, endpoint, data);
        }

        if (!response.ok) {
            const error = await response.json().catch(() => null);
            throw new Error(error?.message ?? `HTTP Error: ${response.status}`);
        }

        if (response.status === 204) return undefined as T;
        return response.json();
    }

    get<T>(endpoint: string) {
        return this.request<T>("GET", endpoint);
    }

    post<T>(endpoint: string, data?: unknown) {
        return this.request<T>("POST", endpoint, data);
    }

    patch<T>(endpoint: string, data?: unknown) {
        return this.request<T>("PATCH", endpoint, data);
    }
}

export const apiClient = new ApiClient();
