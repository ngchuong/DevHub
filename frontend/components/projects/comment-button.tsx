"use client";

import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

interface CommentButtonProps {
  projectId: string;
  commentCount: number;
}

export function CommentButton({ projectId, commentCount }: CommentButtonProps) {
  const router = useRouter();

  const handleClick = () => {
    router.push(`/posts/${projectId}#comments`);
  };

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handleClick}
      title="View comments"
      className="flex items-center gap-1"
    >
      <svg
        className="h-4 w-4"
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
      <span className="text-xs font-medium">{commentCount}</span>
    </Button>
  );
}

