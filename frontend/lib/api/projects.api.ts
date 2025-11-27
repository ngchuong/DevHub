import { BaseApiClient } from "./base";
import type {
  Project,
  CreateProjectDto,
  UpdateProjectDto,
  PaginatedProjectsResponse,
  ProjectsQueryParams,
  VoteDirection,
  VoteResponse,
} from "./types";

/**
 * Projects API Client
 */
export class ProjectsApi extends BaseApiClient {
  private buildQueryString(params?: ProjectsQueryParams): string {
    if (!params) {
      return "";
    }

    const searchParams = new URLSearchParams();

    if (params.currentPage && params.currentPage > 0) {
      searchParams.set("currentPage", params.currentPage.toString());
    }

    if (params.itemsPerPage && params.itemsPerPage > 0) {
      searchParams.set("itemsPerPage", params.itemsPerPage.toString());
    }

    if (params.search && params.search.trim()) {
      searchParams.set("search", params.search.trim());
    }

    const queryString = searchParams.toString();
    return queryString ? `?${queryString}` : "";
  }

  // Public Projects API (no auth required)
  async getProjects(
    params?: ProjectsQueryParams
  ): Promise<PaginatedProjectsResponse> {
    const query = this.buildQueryString(params);
    return this.request<PaginatedProjectsResponse>(`/posts${query}`);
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

  async voteOnProject(
    projectId: string,
    direction: VoteDirection
  ): Promise<VoteResponse> {
    return this.request<VoteResponse>(`/posts/${projectId}/vote`, {
      method: "POST",
      body: JSON.stringify({ direction }),
    });
  }

  // User's own projects CRUD (auth required)
  async getMyProjects(
    params?: ProjectsQueryParams
  ): Promise<PaginatedProjectsResponse> {
    const query = this.buildQueryString(params);
    return this.request<PaginatedProjectsResponse>(`/projects${query}`);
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

