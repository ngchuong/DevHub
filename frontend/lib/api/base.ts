import { isTokenExpired } from "../utils";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";

/**
 * Base API Client with common request handling and token management
 */
export class BaseApiClient {
  protected baseUrl: string;
  private tokenKey = "devhub_token";

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl;
  }

  getToken(): string | null {
    if (typeof window === "undefined") return null;
    const token = localStorage.getItem(this.tokenKey);

    // Check if token is expired and remove it if so
    if (token && isTokenExpired(token)) {
      this.removeToken();
      return null;
    }

    return token;
  }

  setToken(token: string): void {
    if (typeof window === "undefined") return;
    localStorage.setItem(this.tokenKey, token);
  }

  removeToken(): void {
    if (typeof window === "undefined") return;
    localStorage.removeItem(this.tokenKey);
    // Dispatch custom event for session timeout
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("token-expired"));
    }
  }

  protected async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    const token = this.getToken();

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...(options.headers as Record<string, string>),
    };

    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const config: RequestInit = {
      ...options,
      headers,
    };

    const response = await fetch(url, config);

    if (!response.ok) {
      // If unauthorized, remove token
      if (response.status === 401) {
        this.removeToken();
      }
      const error = await response.json().catch(() => ({
        message: response.statusText,
      }));
      throw new Error(error.message || "An error occurred");
    }

    // Handle empty response (204 No Content)
    if (response.status === 204) {
      return undefined as T;
    }

    // Try to parse JSON, but handle empty responses gracefully
    try {
      const text = await response.text();
      // If response body is empty, return undefined
      if (!text.trim()) {
        return undefined as T;
      }
      return JSON.parse(text) as T;
    } catch (error) {
      // If JSON parse fails and status is OK, assume empty body
      if (response.ok) {
        return undefined as T;
      }
      throw error;
    }
  }
}
