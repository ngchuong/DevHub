import { BaseApiClient } from "./base";
import type { Project, CreateProjectDto, UpdateProjectDto } from "./types";

/**
 * Projects API Client
 */
export class ProjectsApi extends BaseApiClient {
  // Public Projects API (no auth required)
  async getProjects(): Promise<Project[]> {
    return this.request<Project[]>("/posts");
  }

  async getProject(id: string): Promise<Project> {
    return this.request<Project>(`/posts/${id}`);
  }

  async incrementProjectView(
    projectId: string
  ): Promise<{ viewCount: number }> {
    return this.request<{ viewCount: number }>(`/posts/${projectId}/view`, {
      method: "POST",
    });
  }

  // User's own projects CRUD (auth required)
  async getMyProjects(): Promise<Project[]> {
    return this.request<Project[]>("/projects");
  }

  async getMyProject(id: string): Promise<Project> {
    return this.request<Project>(`/projects/${id}`);
  }

  async createProject(createProjectDto: CreateProjectDto): Promise<Project> {
    return this.request<Project>("/projects", {
      method: "POST",
      body: JSON.stringify(createProjectDto),
    });
  }

  async updateProject(
    id: string,
    updateProjectDto: UpdateProjectDto
  ): Promise<Project> {
    return this.request<Project>(`/projects/${id}`, {
      method: "PATCH",
      body: JSON.stringify(updateProjectDto),
    });
  }

  async deleteProject(id: string): Promise<void> {
    return this.request<void>(`/projects/${id}`, {
      method: "DELETE",
    });
  }
}

