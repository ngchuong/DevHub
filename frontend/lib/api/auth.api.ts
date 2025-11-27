import { BaseApiClient } from "./base";
import type { AuthResponse, User } from "./types";

/**
 * Auth API Client
 */
export class AuthApi extends BaseApiClient {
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

