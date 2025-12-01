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

      // Parse error response safely
      let errorMessage = "An error occurred";
      try {
        const error = await response.json();
        // Don't expose detailed error messages in production
        if (process.env.NODE_ENV === "development") {
          errorMessage = error.message || response.statusText;
        } else {
          // In production, use generic messages based on status
          switch (response.status) {
            case 400:
              errorMessage = "Invalid request. Please check your input.";
              break;
            case 401:
              errorMessage = "Authentication required. Please log in.";
              break;
            case 403:
              errorMessage = "You don't have permission to perform this action.";
              break;
            case 404:
              errorMessage = "Resource not found.";
              break;
            case 429:
              errorMessage = "Too many requests. Please try again later.";
              break;
            case 500:
              errorMessage = "Server error. Please try again later.";
              break;
            default:
              errorMessage = "An error occurred. Please try again.";
          }
        }
      } catch {
        // If JSON parsing fails, use status text or generic message
        errorMessage = response.statusText || "An error occurred";
      }

      throw new Error(errorMessage);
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
