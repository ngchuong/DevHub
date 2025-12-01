"use client";

import { useMemo } from "react";

interface SafeContentProps {
  content: string;
  className?: string;
  preserveLineBreaks?: boolean;
}

/**
 * Escape HTML entities to prevent XSS
 */
function escapeHtml(text: string): string {
  const map: Record<string, string> = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  };
  return text.replace(/[&<>"']/g, (m) => map[m]);
}

/**
 * Safely renders user-generated content with XSS protection
 * React already escapes text content, but this component provides
 * explicit control for cases where HTML is needed (e.g., line breaks)
 */
export function SafeContent({
  content,
  className = "",
  preserveLineBreaks = false,
}: SafeContentProps) {
  const sanitizedContent = useMemo(() => {
    // Escape HTML entities
    let escaped = escapeHtml(content);

    // Preserve line breaks if requested
    if (preserveLineBreaks) {
      escaped = escaped.replace(/\n/g, "<br />");
    }

    return escaped;
  }, [content, preserveLineBreaks]);

  // If no line breaks needed, use React's safe text rendering
  if (!preserveLineBreaks) {
    return <div className={className}>{content}</div>;
  }

  return (
    <div
      className={className}
      dangerouslySetInnerHTML={{ __html: sanitizedContent }}
    />
  );
}

