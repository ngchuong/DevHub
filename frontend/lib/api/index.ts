import { AuthApi } from "./auth.api";
import { ProjectsApi } from "./projects.api";
import { CommentsApi } from "./comments.api";
import { BookmarksApi } from "./bookmarks.api";
import { UsersApi } from "./users.api";
import { BaseApiClient } from "./base";

// Export all types
export * from "./types";

/**
 * Main API Client that combines all API modules
 */
class ApiClient extends BaseApiClient {
  auth: AuthApi;
  projects: ProjectsApi;
  comments: CommentsApi;
  bookmarks: BookmarksApi;
  users: UsersApi;

  // Convenience methods for backward compatibility
  // Auth methods
  login!: (
    loginDto: Parameters<AuthApi["login"]>[0]
  ) => ReturnType<AuthApi["login"]>;
  register!: (
    registerDto: Parameters<AuthApi["register"]>[0]
  ) => ReturnType<AuthApi["register"]>;
  logout!: () => ReturnType<AuthApi["logout"]>;
  getCurrentUser!: () => ReturnType<AuthApi["getCurrentUser"]>;

  // Token management (exposed from BaseApiClient)
  setToken(token: string): void {
    super.setToken(token);
  }

  // Public Projects methods
  getProjects!: (
    params?: Parameters<ProjectsApi["getProjects"]>[0]
  ) => ReturnType<ProjectsApi["getProjects"]>;
  getProject!: (id: string) => ReturnType<ProjectsApi["getProject"]>;
  incrementProjectView!: (
    id: string
  ) => ReturnType<ProjectsApi["incrementProjectView"]>;

  // User's Projects methods
  getMyProjects!: (
    params?: Parameters<ProjectsApi["getMyProjects"]>[0]
  ) => ReturnType<ProjectsApi["getMyProjects"]>;
  getMyProject!: (id: string) => ReturnType<ProjectsApi["getMyProject"]>;
  getMyProfile!: () => ReturnType<UsersApi["getProfile"]>;
  updateMyProfile!: (
    dto: Parameters<UsersApi["updateProfile"]>[0]
  ) => ReturnType<UsersApi["updateProfile"]>;
  createProject!: (
    dto: Parameters<ProjectsApi["createProject"]>[0]
  ) => ReturnType<ProjectsApi["createProject"]>;
  updateProject!: (
    id: string,
    dto: Parameters<ProjectsApi["updateProject"]>[1]
  ) => ReturnType<ProjectsApi["updateProject"]>;
  deleteProject!: (id: string) => ReturnType<ProjectsApi["deleteProject"]>;

  // Comments methods
  getProjectComments!: (
    projectId: string
  ) => ReturnType<CommentsApi["getProjectComments"]>;
  createComment!: (
    dto: Parameters<CommentsApi["createComment"]>[0]
  ) => ReturnType<CommentsApi["createComment"]>;

  // Bookmarks methods
  toggleBookmark!: (
    projectId: string
  ) => ReturnType<BookmarksApi["toggleBookmark"]>;
  getBookmarks!: () => ReturnType<BookmarksApi["getBookmarks"]>;
  isBookmarked!: (
    projectId: string
  ) => ReturnType<BookmarksApi["isBookmarked"]>;

  constructor(baseUrl?: string) {
    super(baseUrl);
    this.auth = new AuthApi(baseUrl);
    this.projects = new ProjectsApi(baseUrl);
    this.comments = new CommentsApi(baseUrl);
    this.bookmarks = new BookmarksApi(baseUrl);
    this.users = new UsersApi(baseUrl);

    // Initialize convenience methods after instance properties
    this.login = this.auth.login.bind(this.auth);
    this.register = this.auth.register.bind(this.auth);
    this.logout = this.auth.logout.bind(this.auth);
    this.getCurrentUser = this.auth.getCurrentUser.bind(this.auth);

    this.getProjects = this.projects.getProjects.bind(this.projects);
    this.getProject = this.projects.getProject.bind(this.projects);
    this.incrementProjectView = this.projects.incrementProjectView.bind(
      this.projects
    );

    this.getMyProjects = this.projects.getMyProjects.bind(this.projects);
    this.getMyProject = this.projects.getMyProject.bind(this.projects);
    this.createProject = this.projects.createProject.bind(this.projects);
    this.updateProject = this.projects.updateProject.bind(this.projects);
    this.deleteProject = this.projects.deleteProject.bind(this.projects);

    this.getProjectComments = this.comments.getProjectComments.bind(
      this.comments
    );
    this.createComment = this.comments.createComment.bind(this.comments);

    this.toggleBookmark = this.bookmarks.toggleBookmark.bind(this.bookmarks);
    this.getBookmarks = this.bookmarks.getBookmarks.bind(this.bookmarks);
    this.isBookmarked = this.bookmarks.isBookmarked.bind(this.bookmarks);

    this.getMyProfile = this.users.getProfile.bind(this.users);
    this.updateMyProfile = this.users.updateProfile.bind(this.users);
  }
}

export const apiClient = new ApiClient();
