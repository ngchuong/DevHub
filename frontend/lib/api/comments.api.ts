import { BaseApiClient } from "./base";
import type { Comment, CreateCommentDto } from "./types";

/**
 * Comments API Client
 */
export class CommentsApi extends BaseApiClient {
  async getProjectComments(projectId: string): Promise<Comment[]> {
    return this.request<Comment[]>(`/projects/${projectId}/comments`);
  }

  async createComment(commentDto: CreateCommentDto): Promise<Comment> {
    return this.request<Comment>("/comments", {
      method: "POST",
      body: JSON.stringify(commentDto),
    });
  }
}

