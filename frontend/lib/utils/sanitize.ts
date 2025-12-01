/**
 * Sanitize HTML content to prevent XSS attacks
 * Only runs on client-side (browser)
 */
export function sanitizeHtml(html: string): string {
  if (typeof window === "undefined") {
    // Server-side: return as-is, will be sanitized on client
    return html;
  }

  // Dynamically import DOMPurify only on client-side
  const DOMPurify = require("dompurify");
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS: [], // No HTML tags allowed - plain text only
    ALLOWED_ATTR: [],
  });
}

/**
 * Sanitize plain text (escape HTML entities)
 */
export function sanitizeText(text: string): string {
  if (typeof window === "undefined") {
    return text;
  }

  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

/**
 * Sanitize and preserve line breaks for display
 */
export function sanitizeWithLineBreaks(text: string): string {
  const sanitized = sanitizeText(text);
  // Preserve line breaks
  return sanitized.replace(/\n/g, "<br />");
}

