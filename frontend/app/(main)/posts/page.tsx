"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { PostListItem } from "@/components/projects/post-list-item";
import { TrendingPosts } from "@/components/projects/trending-posts";
import {
  apiClient,
  type Project,
  type User,
  type PaginationMeta,
  type VoteResponse,
} from "@/lib/api";
import { Button } from "@/components/ui/button";

export default function PostsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const searchParamsString = searchParams.toString();
  const searchQuery = (searchParams.get("q") || "").trim();
  const pageValue = Number(searchParams.get("page"));
  const currentPage =
    Number.isFinite(pageValue) && pageValue > 0 ? pageValue : 1;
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
        search: searchQuery || undefined,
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
  }, [currentPage, updatePageInUrl, searchQuery]);
  // include searchQuery in deps

  useEffect(() => {
    loadData();
  }, [loadData]);

  const totalResults = pagination?.totalItems ?? projects.length;

  const handlePageChange = (page: number) => {
    if (page === currentPage || page < 1 || (pagination && page > pagination.totalPages)) {
      return;
    }
    updatePageInUrl(page);
  };

  const handleVoteChange = useCallback(
    (projectId: string, vote: VoteResponse) => {
      setProjects((prev) =>
        prev.map((project) =>
          project.id === projectId
            ? {
                ...project,
                upvoteCount: vote.upvoteCount,
                downvoteCount: vote.downvoteCount,
                userVote: vote.userVote,
              }
            : project
        )
      );
    },
    []
  );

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
              {totalResults === 0
                ? `No projects found for "${searchQuery}".`
                : `Found ${totalResults} project${
                    totalResults !== 1 ? "s" : ""
                  } for "${searchQuery}".`}
            </p>
          </div>
        )}

        <div className="flex gap-8">
          {/* Main Content - Posts List */}
          <div className="flex-1 min-w-0">
            {projects.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground">
                  {searchQuery
                    ? `No projects found for "${searchQuery}". Try a different search term.`
                    : "No projects found. Check back later!"}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {projects.map((project) => (
                  <PostListItem
                    key={project.id}
                    project={project}
                    isAuthenticated={!!currentUser}
                    onVoteChange={handleVoteChange}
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

