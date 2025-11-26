// Auth Types
export interface LoginDto {
  email: string;
  password: string;
}

export interface RegisterDto {
  username: string;
  email: string;
  password: string;
  bio?: string;
  location?: string;
}

export interface User {
  id: string;
  username: string;
  email: string;
  avatarUrl: string | null;
  bio: string | null;
  location: string | null;
  githubUrl: string | null;
  linkedinUrl: string | null;
  websiteUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  access_token: string;
  user: User;
  message: string;
}

// Project Types
export interface Project {
  id: string;
  title: string;
  description: string;
  thumbnailUrl: string | null;
  githubUrl: string | null;
  demoUrl: string | null;
  techStack: string[];
  viewCount: number;
  createdAt: string;
  updatedAt: string;
  authorId: string;
  author: User;
  comments?: Comment[];
  bookmarks?: Bookmark[];
  _count?: {
    comments: number;
    bookmarks: number;
  };
}

export interface CreateProjectDto {
  title: string;
  description: string;
  thumbnailUrl?: string;
  githubUrl?: string;
  demoUrl?: string;
  techStack?: string[];
}

export interface UpdateProjectDto {
  title?: string;
  description?: string;
  thumbnailUrl?: string;
  githubUrl?: string;
  demoUrl?: string;
  techStack?: string[];
}

// Comment Types
export interface Comment {
  id: string;
  content: string;
  createdAt: string;
  authorId: string;
  projectId: string;
  author: User;
}

export interface CreateCommentDto {
  content: string;
  projectId: string;
}

// Bookmark Types
export interface Bookmark {
  id: string;
  createdAt: string;
  userId: string;
  projectId: string;
}

// User Profile
export interface UpdateUserProfileDto {
  username?: string;
  email?: string;
  avatarUrl?: string;
  bio?: string;
  location?: string;
  githubUrl?: string;
  linkedinUrl?: string;
  websiteUrl?: string;
}

// Pagination
export interface ProjectsQueryParams {
  currentPage?: number;
  itemsPerPage?: number;
  search?: string;
}

export interface PaginationMeta {
  currentPage: number;
  itemsPerPage: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface PaginatedProjectsResponse {
  data: Project[];
  meta: PaginationMeta;
}

