"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { BookmarkButton } from "./bookmark-button";
import { CommentButton } from "./comment-button";
import { apiClient, type Project, type VoteResponse } from "@/lib/api";
import Image from "next/image";
import Link from "next/link";
import { VoteButtons } from "./vote-buttons";

interface PostListItemProps {
  project: Project;
  isAuthenticated: boolean;
  onVoteChange?: (projectId: string, vote: VoteResponse) => void;
}

export function PostListItem({
  project,
  isAuthenticated,
  onVoteChange,
}: PostListItemProps) {
  const router = useRouter();
  const [isBookmarked, setIsBookmarked] = useState(false);
  const commentCount =
    project._count?.comments ??
    (Array.isArray(project.comments) ? project.comments.length : 0);

  useEffect(() => {
    if (isAuthenticated) {
      // Load bookmark status
      apiClient
        .isBookmarked(project.id)
        .then((result) => setIsBookmarked(result.bookmarked))
        .catch(() => {
          // Ignore errors for bookmark status
        });
    }
  }, [project.id, isAuthenticated]);

  const handleBookmark = async () => {
    if (!isAuthenticated) {
      router.push("/login");
      return;
    }

    try {
      const wasBookmarked = isBookmarked;
      const result = await apiClient.toggleBookmark(project.id);
      setIsBookmarked(result.bookmarked);

      // If bookmark was removed and we're on bookmarks page, reload the page
      if (wasBookmarked && !result.bookmarked && window.location.pathname === "/bookmarks") {
        window.location.reload();
      }
    } catch (error) {
      console.error("Failed to toggle bookmark:", error);
    }
  };

  return (
    <Card className="overflow-hidden hover:shadow-md transition-shadow">
      <div className="flex flex-col md:flex-row min-w-0">
        {project.thumbnailUrl && (
          <div className="relative w-full md:w-64 h-48 md:h-auto bg-muted shrink-0">
            <Image
              src={project.thumbnailUrl}
              alt={project.title}
              fill
              className="object-cover"
              loading="lazy"
              sizes="(max-width: 768px) 100vw, 256px"
              quality={80}
            />
          </div>
        )}
        <div className="flex-1 flex flex-col min-w-0">
          <CardContent className="flex-1 p-4 sm:p-6">
            <div className="flex flex-col h-full">
              <div className="flex-1 min-w-0">
                <Link
                  href={`/posts/${project.id}`}
                  className="text-lg sm:text-xl font-semibold hover:text-primary transition-colors mb-2 block line-clamp-2 break-words"
                >
                  {project.title}
                </Link>
                <p className="text-sm sm:text-base text-muted-foreground line-clamp-2 mb-4 break-words">
                  {project.description}
                </p>
                {project.techStack && project.techStack.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-4">
                    {project.techStack.slice(0, 5).map((tech, index) => (
                      <span
                        key={index}
                        className="px-2 py-1 text-xs bg-secondary text-secondary-foreground rounded-md whitespace-nowrap"
                      >
                        {tech}
                      </span>
                    ))}
                    {project.techStack.length > 5 && (
                      <span className="px-2 py-1 text-xs text-muted-foreground whitespace-nowrap">
                        +{project.techStack.length - 5} more
                      </span>
                    )}
                  </div>
                )}
              </div>
              <div className="pt-4 border-t">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="flex flex-col min-w-0">
                    <span className="text-sm font-medium text-foreground">
                      {project.author?.username || "Unknown"}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {new Date(project.createdAt).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 sm:gap-3 flex-shrink-0">
                    <VoteButtons
                      projectId={project.id}
                      initialUpvotes={project.upvoteCount ?? 0}
                      initialDownvotes={project.downvoteCount ?? 0}
                      initialUserVote={project.userVote ?? null}
                      isAuthenticated={isAuthenticated}
                      size="sm"
                      onChange={(data) => {
                        onVoteChange?.(project.id, data);
                      }}
                      className="flex-shrink-0"
                    />
                    <BookmarkButton
                      projectId={project.id}
                      isBookmarked={isBookmarked}
                      onToggle={handleBookmark}
                      disabled={!isAuthenticated}
                    />
                    <CommentButton
                      projectId={project.id}
                      commentCount={commentCount}
                    />
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </div>
      </div>
    </Card>
  );
}

