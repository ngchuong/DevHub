"use client";

import { useEffect, useState, useMemo, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { PostListItem } from "@/components/projects/post-list-item";
import { TrendingPosts } from "@/components/projects/trending-posts";
import { apiClient, type Project, type User, type PaginationMeta } from "@/lib/api";
import { Button } from "@/components/ui/button";

export default function PostsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const searchParamsString = searchParams.toString();
  const searchQuery = searchParams.get("q") || "";
  const currentPage = useMemo(() => {
    const pageValue = Number(searchParams.get("page"));
    return Number.isFinite(pageValue) && pageValue > 0 ? pageValue : 1;
  }, [searchParamsString]);
  const ITEMS_PER_PAGE = 20;

  const [projects, setProjects] = useState<Project[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);

  const updatePageInUrl = useCallback(
    (page: number) => {
      const params = new URLSearchParams(searchParamsString);
      if (page <= 1) {
        params.delete("page");
      } else {
        params.set("page", page.toString());
      }
      const queryString = params.toString();
      router.push(queryString ? `/posts?${queryString}` : "/posts", {
        scroll: true,
      });
    },
    [router, searchParamsString]
  );

  const loadData = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Load projects (public, no auth required)
      const response = await apiClient.getProjects({
        currentPage,
        itemsPerPage: ITEMS_PER_PAGE,
      });

      if (response.meta.totalPages > 0 && currentPage > response.meta.totalPages) {
        updatePageInUrl(response.meta.totalPages);
        return;
      }

      setProjects(response.data);
      setPagination(response.meta);

      // Try to get current user (optional)
      try {
        const user = await apiClient.getCurrentUser();
        setCurrentUser(user);
      } catch {
        // User not authenticated, that's fine
        setCurrentUser(null);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to load projects";
      setError(errorMessage);
      setProjects([]); // Set empty array on error
    } finally {
      setIsLoading(false);
    }
  }, [currentPage, updatePageInUrl]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handlePageChange = (page: number) => {
    if (page === currentPage || page < 1 || (pagination && page > pagination.totalPages)) {
      return;
    }
    updatePageInUrl(page);
  };

  // Filter projects based on search query
  const filteredProjects = useMemo(() => {
    if (!searchQuery.trim()) {
      return projects;
    }

    const query = searchQuery.toLowerCase().trim();
    return projects.filter((project) => {
      const titleMatch = project.title.toLowerCase().includes(query);
      const descriptionMatch = project.description.toLowerCase().includes(query);
      const techStackMatch = project.techStack?.some((tech) =>
        tech.toLowerCase().includes(query)
      );
      const authorMatch = project.author?.username.toLowerCase().includes(query);

      return titleMatch || descriptionMatch || techStackMatch || authorMatch;
    });
  }, [projects, searchQuery]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground">Loading posts...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-background">
      <div className="max-w-7xl mx-auto px-6 md:px-8 lg:px-12 xl:px-16 py-8">
        {error && (
          <div className="mb-4 p-4 bg-destructive/10 text-destructive rounded-md">
            {error}
          </div>
        )}

        {/* Search Results Info */}
        {searchQuery && (
          <div className="mb-4 flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              {filteredProjects.length === 0
                ? "No projects found"
                : `Found ${filteredProjects.length} project${filteredProjects.length !== 1 ? "s" : ""} for "${searchQuery}"`}
            </p>
          </div>
        )}

        <div className="flex gap-8">
          {/* Main Content - Posts List */}
          <div className="flex-1 min-w-0">
            {projects.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground">
                  No projects found. Check back later!
                </p>
              </div>
            ) : filteredProjects.length === 0 && searchQuery ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground mb-2">
                  No projects found matching &quot;{searchQuery}&quot;
                </p>
                <p className="text-sm text-muted-foreground">
                  Try a different search term
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredProjects.map((project) => (
                  <PostListItem
                    key={project.id}
                    project={project}
                    isAuthenticated={!!currentUser}
                  />
                ))}
                {pagination && pagination.totalPages > 1 && (
                  <div className="flex items-center justify-between pt-6 border-t">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={currentPage === 1}
                      onClick={() => handlePageChange(currentPage - 1)}
                    >
                      Previous
                    </Button>
                    <span className="text-sm text-muted-foreground">
                      Page {currentPage} of {pagination.totalPages}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={pagination.hasNextPage === false}
                      onClick={() => handlePageChange(currentPage + 1)}
                    >
                      Next
                    </Button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Sidebar - Trending Posts */}
          <aside className="hidden lg:block w-80 shrink-0">
            {projects.length > 0 && !searchQuery && (
              <TrendingPosts projects={projects} />
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}

