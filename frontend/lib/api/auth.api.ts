import { BaseApiClient } from "./base";
import type { LoginDto, RegisterDto, AuthResponse, User } from "./types";

/**
 * Auth API Client
 */
export class AuthApi extends BaseApiClient {
  async login(loginDto: LoginDto): Promise<AuthResponse> {
    const response = await this.request<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify(loginDto),
    });
    if (response.access_token) {
      this.setToken(response.access_token);
    }
    return response;
  }

  async register(registerDto: RegisterDto): Promise<AuthResponse> {
    const response = await this.request<AuthResponse>("/auth/register", {
      method: "POST",
      body: JSON.stringify(registerDto),
    });
    if (response.access_token) {
      this.setToken(response.access_token);
    }
    return response;
  }

  async logout(): Promise<{ message: string }> {
    try {
      await this.request<{ message: string }>("/auth/logout", {
        method: "POST",
      });
    } finally {
      // Always remove token, even if request fails
      this.removeToken();
    }
    return { message: "Logout successful" };
  }

  async getCurrentUser(): Promise<User> {
    return this.request<User>("/auth/me");
  }
}

