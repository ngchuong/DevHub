"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { apiClient, type VoteDirection, type VoteResponse } from "@/lib/api";

interface VoteButtonsProps {
  projectId: string;
  initialUpvotes: number;
  initialDownvotes: number;
  initialUserVote?: VoteDirection | null;
  isAuthenticated: boolean;
  size?: "sm" | "md";
  className?: string;
  onChange?: (state: VoteResponse) => void;
}

const arrowClasses = "h-3.5 w-3.5";

export function VoteButtons({
  projectId,
  initialUpvotes,
  initialDownvotes,
  initialUserVote = null,
  isAuthenticated,
  size = "md",
  className,
  onChange,
}: VoteButtonsProps) {
  const router = useRouter();
  const [state, setState] = useState<VoteResponse>({
    upvoteCount: initialUpvotes,
    downvoteCount: initialDownvotes,
    userVote: initialUserVote,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setState({
      upvoteCount: initialUpvotes,
      downvoteCount: initialDownvotes,
      userVote: initialUserVote ?? null,
    });
  }, [initialUpvotes, initialDownvotes, initialUserVote]);

  const handleVote = async (direction: VoteDirection) => {
    if (isSubmitting) {
      return;
    }

    if (!isAuthenticated) {
      router.push("/login");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await apiClient.voteOnProject(projectId, direction);
      setState(result);
      onChange?.(result);
    } catch (error) {
      console.error("Failed to update vote:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const baseClasses =
    size === "sm"
      ? "px-2 py-1 text-xs"
      : "px-3 py-1.5 text-sm font-medium";

  const buttonClasses = (active: boolean) =>
    cn(
      "flex items-center gap-1 rounded-full border transition-colors disabled:opacity-50 disabled:pointer-events-none",
      baseClasses,
      active
        ? "bg-primary text-primary-foreground border-primary shadow-sm"
        : "bg-muted/40 text-muted-foreground border-border hover:bg-muted/70"
    );

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <button
        type="button"
        className={buttonClasses(state.userVote === "up")}
        onClick={() => handleVote("up")}
        disabled={isSubmitting}
        aria-pressed={state.userVote === "up"}
      >
        <svg
          className={arrowClasses}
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
        <span>{state.upvoteCount}</span>
      </button>
      <button
        type="button"
        className={buttonClasses(state.userVote === "down")}
        onClick={() => handleVote("down")}
        disabled={isSubmitting}
        aria-pressed={state.userVote === "down"}
      >
        <svg
          className={arrowClasses}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 9l-7 7-7-7"
          />
        </svg>
        <span>{state.downvoteCount}</span>
      </button>
    </div>
  );
}

