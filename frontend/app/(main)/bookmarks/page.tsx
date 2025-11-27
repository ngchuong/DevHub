"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { apiClient, type Project, type User } from "@/lib/api";
import { PostListItem } from "@/components/projects/post-list-item";
import { useToast } from "@/hooks/use-toast";

export default function BookmarksPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [bookmarks, setBookmarks] = useState<Project[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Check authentication
      try {
        const user = await apiClient.getCurrentUser();
        setCurrentUser(user);
      } catch {
        // Redirect to posts if not authenticated
        router.push("/posts");
        return;
      }

      // Load bookmarks
      try {
        const bookmarksData = await apiClient.getBookmarks();
        setBookmarks(bookmarksData);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : String(err);
        if (errorMessage.includes("401") || errorMessage.includes("Unauthorized")) {
          router.push("/posts");
        } else {
          setError(errorMessage || "Failed to load bookmarks");
          toast({
            variant: "failed",
            title: "Failed to load bookmarks",
            description: errorMessage || "An error occurred while loading your bookmarks.",
          });
        }
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : String(err);
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  // Set up interval to refresh bookmarks periodically
  useEffect(() => {
    if (!currentUser) return;

    const interval = setInterval(() => {
      // Silently refresh bookmarks in background
      apiClient
        .getBookmarks()
        .then((bookmarksData) => {
          setBookmarks(bookmarksData);
        })
        .catch(() => {
          // Ignore errors for background refresh
        });
    }, 5000); // Refresh every 5 seconds

    return () => clearInterval(interval);
  }, [currentUser]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground">Loading bookmarks...</p>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return null; // Redirect handled by loadData
  }

  return (
    <div className="bg-background">
      <div className="max-w-7xl mx-auto px-6 md:px-8 lg:px-12 xl:px-16 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">My Bookmarks</h1>
          <p className="text-muted-foreground">
            Projects you&apos;ve saved for later
          </p>
        </div>

        {error && (
          <div className="mb-4 p-4 bg-destructive/10 text-destructive rounded-md">
            {error}
          </div>
        )}

        {bookmarks.length === 0 ? (
          <div className="text-center py-12">
            <svg
              className="mx-auto h-12 w-12 text-muted-foreground mb-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"
              />
            </svg>
            <p className="text-muted-foreground mb-2">No bookmarks yet</p>
            <p className="text-sm text-muted-foreground">
              Start bookmarking projects you like to find them here later
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {bookmarks.map((project) => (
              <PostListItem
                key={project.id}
                project={project}
                isAuthenticated={!!currentUser}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

