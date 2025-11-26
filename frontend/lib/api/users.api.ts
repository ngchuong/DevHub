import { BaseApiClient } from "./base";
import type { User, UpdateUserProfileDto } from "./types";

export class UsersApi extends BaseApiClient {
  async getProfile(): Promise<User> {
    return this.request<User>("/users/me");
  }

  async updateProfile(dto: UpdateUserProfileDto): Promise<User> {
    return this.request<User>("/users/me", {
      method: "PATCH",
      body: JSON.stringify(dto),
    });
  }
}


