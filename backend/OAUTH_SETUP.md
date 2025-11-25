# OAuth Setup Guide

## Overview

This application now supports OAuth authentication with Google and GitHub. Users can sign in using their Google or GitHub accounts, and their information will be stored in the database.

## Environment Variables

Add the following environment variables to your `.env` file:

### Google OAuth
```env
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_CALLBACK_URL=http://localhost:3000/auth/google/callback
```

### GitHub OAuth
```env
GITHUB_CLIENT_ID=your_github_client_id
GITHUB_CLIENT_SECRET=your_github_client_secret
GITHUB_CALLBACK_URL=http://localhost:3000/auth/github/callback
```

### Frontend URL
```env
FRONTEND_URL=http://localhost:3001
```

## Setting up Google OAuth

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the Google+ API
4. Go to "Credentials" → "Create Credentials" → "OAuth 2.0 Client ID"
5. Configure the consent screen if prompted
6. Set application type to "Web application"
7. Add authorized redirect URIs:
   - `http://localhost:3000/auth/google/callback` (for development)
   - `https://yourdomain.com/auth/google/callback` (for production)
8. Copy the Client ID and Client Secret to your `.env` file

## Setting up GitHub OAuth

1. Go to [GitHub Developer Settings](https://github.com/settings/developers)
2. Click "New OAuth App"
3. Fill in the application details:
   - **Application name**: Your app name
   - **Homepage URL**: Your app URL
   - **Authorization callback URL**: `http://localhost:3000/auth/github/callback`
4. Click "Register application"
5. Copy the Client ID and generate a Client Secret
6. Add both to your `.env` file

## Database Changes

The User model has been updated to support OAuth:
- `password` is now optional (nullable)
- `provider` field added (values: 'local', 'google', 'github')
- `providerId` field added (stores OAuth provider's user ID)
- Index added on `(provider, providerId)` for efficient lookups

Run the migration:
```bash
yarn prisma migrate dev
```

## How It Works

1. User clicks "Login with Google" or "Login with GitHub" on the frontend
2. Frontend redirects to backend OAuth endpoint (`/auth/google` or `/auth/github`)
3. Backend redirects user to OAuth provider (Google/GitHub)
4. User authorizes the application
5. OAuth provider redirects back to callback URL (`/auth/google/callback` or `/auth/github/callback`)
6. Backend validates the OAuth response and:
   - Finds existing user by `provider` and `providerId`
   - Or finds existing user by email and links OAuth account
   - Or creates new user with OAuth information
7. Backend creates a session and redirects to frontend

## Features

- **Automatic user creation**: New users are automatically created when they first log in with OAuth
- **Account linking**: If a user with the same email exists, the OAuth account is linked
- **Email fetching**: For GitHub, the system attempts to fetch email from GitHub API if not provided in profile
- **Avatar sync**: User avatars are updated from OAuth provider on each login
- **Session-based authentication**: Uses Express sessions (same as local login)

## API Endpoints

- `GET /auth/google` - Initiates Google OAuth flow
- `GET /auth/google/callback` - Google OAuth callback
- `GET /auth/github` - Initiates GitHub OAuth flow
- `GET /auth/github/callback` - GitHub OAuth callback

## Testing

1. Make sure all environment variables are set
2. Start the backend server: `yarn start:dev`
3. Navigate to the login page
4. Click "Login with Google" or "Login with GitHub"
5. Complete the OAuth flow
6. You should be redirected to `/posts` after successful authentication

