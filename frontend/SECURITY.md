# Frontend Security Measures

This document outlines the security measures implemented in the DevHub frontend.

## Implemented Security Features

### 1. **Security Headers** - Next.js Configuration

- `Strict-Transport-Security` - Enforces HTTPS
- `X-Frame-Options: SAMEORIGIN` - Prevents clickjacking
- `X-Content-Type-Options: nosniff` - Prevents MIME type sniffing
- `X-XSS-Protection` - Browser XSS filter
- `Referrer-Policy` - Controls referrer information
- `Permissions-Policy` - Restricts browser features

### 2. **XSS Protection**

- **SafeContent Component** - Sanitizes user-generated content
- HTML entities are escaped before rendering
- Used for comments and other user-generated content
- Located in `components/ui/safe-content.tsx`

### 3. **Input Validation**

- **Zod Schemas** - Strong validation for all forms
- **React Hook Form** - Client-side form validation
- URL validation for external links
- Length limits on all text inputs

### 4. **Session Management**

- JWT token expiration checking
- Automatic token cleanup on expiration
- Session timeout warning system
- Secure token storage in localStorage

### 5. **Error Handling**

- Generic error messages in production
- Detailed errors only in development
- No sensitive information exposed to users
- Safe error parsing in API client

### 6. **API Security**

- Token-based authentication
- Automatic token refresh handling
- Secure request headers
- Error handling that doesn't leak information

## Security Best Practices

### Content Sanitization

Always use the `SafeContent` component for user-generated content:

```tsx
import { SafeContent } from "@/components/ui/safe-content";

<SafeContent content={userContent} preserveLineBreaks className="..." />;
```

### Input Validation

Use Zod schemas for all form inputs:

```tsx
const schema = z.object({
  title: z.string().min(3).max(100),
  url: z.string().url().optional(),
});
```

### Error Handling

Never expose internal error details:

```tsx
// ❌ Bad
throw new Error(error.message);

// ✅ Good
const safeMessage =
  process.env.NODE_ENV === "development" ? error.message : "An error occurred";
```

## Environment Variables

Required variables (production):

- `NEXT_PUBLIC_API_URL` - Backend API URL

## Security Checklist

- [x] Security headers configured
- [x] XSS protection for user content
- [x] Input validation with Zod
- [x] Safe error handling
- [x] Session timeout management
- [ ] Content Security Policy (consider adding if needed)
- [ ] Rate limiting on client-side (if needed)
- [ ] HTTPS enforcement in production
- [ ] Regular dependency updates

## Additional Recommendations

1. **CSP Headers** - Consider adding Content Security Policy headers
2. **Client-side rate limiting** - Prevent excessive API calls
3. **Subresource Integrity** - For external scripts/stylesheets
4. **Regular security audits** - Use `npm audit` regularly
5. **Dependency updates** - Keep packages up to date
6. **Error logging** - Consider adding error tracking service (Sentry, etc.)

## Production Deployment

Before deploying to production:

1. ✅ Set `NODE_ENV=production`
2. ✅ Configure `NEXT_PUBLIC_API_URL`
3. ✅ Enable HTTPS/TLS
4. ✅ Review and test all security headers
5. ✅ Audit dependencies: `npm audit`
6. ✅ Test XSS protection with various inputs
7. ✅ Verify error messages don't leak information
