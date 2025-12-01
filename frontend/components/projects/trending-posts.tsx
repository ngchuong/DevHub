"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { type Project } from "@/lib/api";
import Image from "next/image";
import Link from "next/link";

interface TrendingPostsProps {
  projects: Project[];
}

export function TrendingPosts({ projects }: TrendingPostsProps) {
  // Sort by bookmarks + comments count (trending)
  const trending = [...projects]
    .sort((a, b) => {
      const aVotes = (a.upvoteCount ?? 0) - (a.downvoteCount ?? 0);
      const bVotes = (b.upvoteCount ?? 0) - (b.downvoteCount ?? 0);
      const aScore =
        aVotes + (a._count?.bookmarks || 0) + (a._count?.comments || 0);
      const bScore =
        bVotes + (b._count?.bookmarks || 0) + (b._count?.comments || 0);
      return bScore - aScore;
    })
    .slice(0, 5);

  return (
    <Card className="sticky top-20">
      <CardHeader>
        <CardTitle className="text-lg">Trending Posts</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {trending.map((project, index) => {
          const commentCount = project._count?.comments || 0;
          const viewCount = project.viewCount ?? 0;
          const netVotes =
            (project.upvoteCount ?? 0) - (project.downvoteCount ?? 0);
          return (
            <Link
              key={project.id}
              href={`/posts/${project.id}`}
              className="block group"
            >
              <div className="flex gap-3 hover:bg-accent/50 p-2 rounded-md transition-colors">
                <div className="flex-shrink-0 w-8 h-8 flex items-center justify-center text-sm font-bold text-muted-foreground">
                  {index + 1}
                </div>
                {project.thumbnailUrl && (
                  <div className="relative w-16 h-16 flex-shrink-0 rounded-md overflow-hidden bg-muted">
                    <Image
                      src={project.thumbnailUrl}
                      alt={project.title}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform"
                      loading="lazy"
                      sizes="64px"
                      quality={75}
                    />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-semibold line-clamp-2 group-hover:text-primary transition-colors">
                    {project.title}
                  </h4>
                  <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground min-w-0">
                    <span className="truncate">{project.author?.username}</span>
                  </div>
                  <div className="flex items-center gap-4 mt-1 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <svg
                        className="h-3.5 w-3.5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                        />
                      </svg>
                      {commentCount}
                    </span>
                    <span className="flex items-center gap-1">
                      <svg
                        className="h-3.5 w-3.5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M2.458 12C3.732 7.943 7.523 5 12 5s8.268 2.943 9.542 7c-1.274 4.057-5.065 7-9.542 7s-8.268-2.943-9.542-7z"
                        />
                      </svg>
                      {viewCount}
                    </span>
                    <span className="flex items-center gap-1">
                      <svg
                        className="h-3.5 w-3.5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M5 15l7-7 7 7"
                        />
                      </svg>
                      {netVotes}
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          );
        })}
      </CardContent>
    </Card>
  );
}

