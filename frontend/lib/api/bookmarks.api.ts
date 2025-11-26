import { BaseApiClient } from "./base";
import type { Bookmark, Project } from "./types";

/**
 * Bookmarks API Client
 */
export class BookmarksApi extends BaseApiClient {
  async toggleBookmark(projectId: string): Promise<{ bookmarked: boolean }> {
    return this.request<{ bookmarked: boolean }>(
      `/projects/${projectId}/bookmark`,
      {
        method: "POST",
      }
    );
  }

  async getBookmarks(): Promise<Project[]> {
    return this.request<Project[]>("/bookmarks");
  }

  async isBookmarked(projectId: string): Promise<{ bookmarked: boolean }> {
    return this.request<{ bookmarked: boolean }>(
      `/projects/${projectId}/bookmarked`
    );
  }
}

