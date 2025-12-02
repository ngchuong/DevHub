# DevHub

## 1. Title

**DevHub** - A technology project sharing platform, inspired by ProductHunt

## 2. Overview

DevHub is a web platform that allows developers to share, discover, and interact with technology projects. Users can post their projects, bookmark favorite projects, comment, and interact with the community. The project is built with a modern full-stack architecture, supporting multi-method authentication (Local, Google OAuth, GitHub OAuth).

## 3. Features

- 🔐 **Multi-method Authentication**: Login/register with email/password, Google OAuth, or GitHub OAuth
- 📝 **Project Management**: Create, edit, delete, and view project details
- 🔖 **Bookmark**: Save and manage favorite projects
- 💬 **Comments**: Discuss and interact with projects
- 👤 **User Profile**: Manage personal information, avatar, bio, links
- 📊 **Pagination**: Support pagination and project search
- 👁️ **View Statistics**: Track view count for each project
- ⬆️⬇️ **Voting System**: Upvote and downvote projects
- 🖼️ **Image Upload**: Upload and optimize project thumbnails with automatic compression
- 🎨 **Modern UI/UX**: Beautiful interface with Tailwind CSS and Radix UI
- 📚 **API Documentation**: Interactive Swagger/OpenAPI documentation
- ⚡ **Caching**: Redis-based caching for improved performance
- 🔒 **Security**: Helmet.js for security headers, rate limiting with Throttler

## 4. Tech Stack

### Backend
- **Framework**: NestJS 11.x
- **Language**: TypeScript 5.7
- **Database**: PostgreSQL 17
- **ORM**: Prisma 6.18
- **Cache**: Redis 7
- **Authentication**: 
  - Passport.js
  - JWT (JSON Web Tokens)
  - OAuth 2.0 (Google, GitHub)
- **Validation**: class-validator, class-transformer
- **Security**: 
  - bcrypt for password hashing
  - Helmet.js for security headers
  - Throttler for rate limiting
- **Image Processing**: Sharp for image optimization and compression
- **API Documentation**: Swagger/OpenAPI with @nestjs/swagger
- **Logging**: Winston for structured logging

### Frontend
- **Framework**: Next.js 16.0.3
- **Language**: TypeScript 5
- **UI Library**: React 19.2
- **Styling**: Tailwind CSS 4
- **UI Components**: Radix UI
- **State Management**: Redux Toolkit
- **HTTP Client**: Fetch API

### DevOps & Tools
- **Containerization**: Docker & Docker Compose
- **Database Management**: pgAdmin 4
- **Cache**: Redis 7
- **Package Manager**: Yarn (Backend), npm (Frontend)
- **Node Version**: 22.x

## 5. Installation
### Installation with Docker (Recommended)

1. **Clone repository**:
```bash
git clone <repository-url>
cd DevHub
```

2. **Start services**:
```bash
docker-compose up -d
```

This command will automatically:
- Start PostgreSQL database
- Start pgAdmin
- Start Redis cache
- Build and run Backend (NestJS)
- Build and run Frontend (Next.js)
- Run Prisma migrations

3. **Check logs**:
```bash
docker-compose logs -f
```

4. **Stop services**:
```bash
docker-compose down
```

5. **Remove all old data** (if needed):
```bash
docker-compose down -v
```

### Manual Setup

#### Backend Setup

1. **Navigate to backend directory**:
```bash
cd backend
```

2. **Install dependencies**:
```bash
yarn install
```

3. **Create `.env` file** in the `backend` directory:
```env
# Required
DATABASE_URL="postgresql://admin:secret@localhost:5432/devhub_db"
JWT_SECRET="your-super-secret-jwt-key-change-in-production-at-least-32-characters"

# Server Configuration
FRONTEND_URL="http://localhost:3001"
PORT=3000
NODE_ENV=development

# Redis (Optional - for caching)
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_URL=redis://localhost:6379
CACHE_ENABLED=true
CACHE_TTL=3600

# Logging (Optional)
LOG_LEVEL=debug
LOG_TO_FILE=false

# Google OAuth (Optional)
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_CALLBACK_URL=http://localhost:3000/auth/google/callback

# GitHub OAuth (Optional)
GITHUB_CLIENT_ID=your_github_client_id
GITHUB_CLIENT_SECRET=your_github_client_secret
GITHUB_CALLBACK_URL=http://localhost:3000/auth/github/callback
```

4. **Ensure PostgreSQL and Redis are running** (or use Docker):
```bash
docker-compose up -d postgres pgadmin redis
```

5. **Run Prisma migrations**:
```bash
yarn prisma generate
yarn prisma migrate dev
yarn prisma db seed  # (if seed data exists)
```

6. **Start backend**:
```bash
yarn start:dev
```

Backend will run at: `http://localhost:3000`

#### Frontend Setup

1. **Navigate to frontend directory**:
```bash
cd frontend
```

2. **Install dependencies**:
```bash
npm install
```

3. **Create `.env.local` file** in the `frontend` directory:
```env
NEXT_PUBLIC_API_URL=http://localhost:3000
```

4. **Start frontend**:
```bash
npm run dev
```

Frontend will run at: `http://localhost:3001`

## 6. Usage: Usage Instructions

### Access the Application

- **Frontend**: http://localhost:3001
- **Backend API**: http://localhost:3000
- **Swagger API Docs**: http://localhost:3000/api
- **pgAdmin**: http://localhost:8080
  - Email: `admin@admin.com`
  - Password: `admin`

### Basic Usage Workflow

1. **Register/Login**:
   - Create a new account with email/password
   - Or login with Google/GitHub OAuth

2. **Create Project**:
   - After logging in, click "Create Project"
   - Fill in information: title, description, tech stack, links (GitHub, Demo)
   - Upload thumbnail (if available)

3. **Explore Projects**:
   - View project list on homepage
   - Click on a project to view details
   - Bookmark favorite projects
   - Vote (upvote/downvote) on projects

4. **Interact**:
   - Comment on projects
   - Upload and optimize project images
   - View profiles of other developers

## 7. Project Structure

```
DevHub/
├── backend/                    # NestJS Backend
│   ├── src/
│   │   ├── auth/              # Authentication module
│   │   │   ├── guards/         # Auth guards (JWT, Local, OAuth)
│   │   │   ├── strategies/    # Passport strategies
│   │   │   ├── dto/           # Data Transfer Objects
│   │   │   └── auth.controller.ts
│   │   ├── users/             # User management
│   │   ├── projects/          # Project management
│   │   │   ├── dto/           # Project DTOs
│   │   │   ├── projects.controller.ts
│   │   │   └── posts.controller.ts  # Public posts endpoint
│   │   ├── bookmarks/         # Bookmark functionality
│   │   ├── comments/          # Comment system
│   │   ├── prisma/            # Prisma service
│   │   ├── common/            # Shared utilities
│   │   │   ├── cache/        # Redis cache service
│   │   │   ├── image/        # Image upload & optimization
│   │   │   ├── logger/       # Winston logging
│   │   │   └── middleware/   # Request middleware
│   │   ├── config/            # Configuration & env validation
│   │   └── main.ts            # Application entry point
│   ├── prisma/
│   │   ├── schema.prisma      # Database schema
│   │   ├── migrations/        # Database migrations
│   │   └── seed.ts            # Seed data
│   ├── Dockerfile
│   └── package.json
│
├── frontend/                   # Next.js Frontend
│   ├── app/                   # Next.js App Router
│   │   ├── (auth)/            # Auth routes group
│   │   │   ├── login/
│   │   │   └── auth/
│   │   ├── (main)/            # Main routes group
│   │   │   ├── page.tsx       # Home page
│   │   │   ├── projects/      # Project pages
│   │   │   ├── posts/         # Public posts
│   │   │   ├── bookmarks/     # User bookmarks
│   │   │   └── account/       # User account
│   │   └── layout.tsx
│   ├── components/            # React components
│   │   ├── layout/           # Layout components
│   │   ├── projects/         # Project-related components
│   │   └── ui/               # UI components (Radix UI)
│   ├── lib/
│   │   ├── api/              # API client functions
│   │   ├── store/            # Redux store
│   │   └── utils.ts          # Utility functions
│   ├── hooks/                # Custom React hooks
│   ├── Dockerfile
│   └── package.json
│
├── docker-compose.yml          # Docker Compose config
├── docker-compose.prod.yml    # Production config
└── README.md                  # This file
```

## 8. API Document

### Base URL
```
http://localhost:3000
```

### Swagger Documentation

Interactive API documentation is available at:

The Swagger UI provides:
- Complete API endpoint documentation
- Request/response schemas
- Try-it-out functionality
- JWT authentication support

### Authentication

The API uses **JWT (JSON Web Tokens)** for authentication. After successful login, the client needs to send the token in the header:

```
Authorization: Bearer <token>
```

### Endpoints

#### Authentication (`/auth`)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/auth/register` | Public | Register a new account |
| POST | `/auth/login` | Public | Login with email/password |
| POST | `/auth/logout` | Public | Logout |
| GET | `/auth/me` | Required | Get current user information |
| GET | `/auth/google` | Public | Initiate Google OAuth flow |
| GET | `/auth/google/callback` | Public | Callback from Google OAuth |
| GET | `/auth/github` | Public | Initiate GitHub OAuth flow |
| GET | `/auth/github/callback` | Public | Callback from GitHub OAuth |

**Request Example - Register**:
```json
POST /auth/register
{
  "username": "johndoe",
  "email": "john@example.com",
  "password": "securepassword123"
}
```

**Response Example - Login**:
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "clxxx...",
    "username": "johndoe",
    "email": "john@example.com"
  },
  "message": "Login successful"
}
```

#### Projects (`/projects`) - Protected

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/projects` | Required | Get list of projects (with pagination) |
| GET | `/projects/:id` | Required | Get project details |
| POST | `/projects` | Required | Create a new project |
| PATCH | `/projects/:id` | Required | Update project |
| DELETE | `/projects/:id` | Required | Delete project |

**Query Parameters** (GET `/projects`):
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 10)
- `search`: Search by title/description

**Request Example - Create Project**:
```json
POST /projects
Authorization: Bearer <token>
{
  "title": "My Awesome Project",
  "description": "A cool project description",
  "techStack": ["React", "Node.js", "PostgreSQL"],
  "githubUrl": "https://github.com/user/repo",
  "demoUrl": "https://demo.example.com",
  "thumbnailUrl": "https://example.com/image.jpg"
}
```

#### Posts (`/posts`) - Public

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/posts` | Public | Get list of public posts |
| GET | `/posts/:id` | Public | Get post details |
| POST | `/posts/:id/view` | Public | Increment view count |
| POST | `/posts/:id/vote` | Public | Vote on a project (upvote/downvote) |

**Request Example - Vote**:
```json
POST /posts/:id/vote
{
  "direction": "up"  // or "down"
}
```

**Response Example - Vote**:
```json
{
  "upvoteCount": 42,
  "downvoteCount": 5,
  "userVote": "up"
}
```

#### Bookmarks (`/bookmarks`)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/bookmarks` | Required | Get user's bookmarks list |
| POST | `/projects/:projectId/bookmark` | Required | Toggle bookmark |
| GET | `/projects/:projectId/bookmarked` | Required | Check if bookmarked |

#### Comments (`/comments`)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/projects/:projectId/comments` | Public | Get project comments |
| POST | `/comments` | Required | Create a new comment |

**Request Example - Create Comment**:
```json
POST /comments
Authorization: Bearer <token>
{
  "projectId": "clxxx...",
  "content": "Great project! Well done!"
}
```

#### Users (`/users`)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/users` | Public | Get list of users (with pagination) |
| GET | `/users/:id` | Public | Get user information |
| GET | `/users/me` | Required | Get current user information |
| PATCH | `/users/me` | Required | Update user information |

#### Images (`/images`) - Protected

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/images/upload` | Required | Upload and compress image |

**Request Example - Upload Image**:
```
POST /images/upload
Content-Type: multipart/form-data
Authorization: Bearer <token>

file: <image file>
generateThumbnail: true (optional)
width: 1200 (optional)
height: 1200 (optional)
quality: 80 (optional, 1-100)
```

**Response Example - Upload Image**:
```json
{
  "url": "/uploads/compressed-image.jpg",
  "thumbnailUrl": "/uploads/thumbnail-image.jpg",
  "metadata": {
    "width": 1200,
    "height": 800,
    "format": "jpeg",
    "originalSize": 2048576,
    "compressedSize": 512000
  }
}
```

### Response Format

**Success Response**:
```json
{
  "id": "clxxx...",
  "title": "Project Title",
  "description": "Description",
  "upvoteCount": 42,
  "downvoteCount": 5,
  "userVote": "up",
  "viewCount": 100,
  ...
}
```

**Paginated Response**:
```json
{
  "data": [...],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 100,
    "totalPages": 10
  }
}
```

**Error Response**:
```json
{
  "statusCode": 400,
  "message": ["error message 1", "error message 2"],
  "error": "Bad Request"
}
```

### Status Codes

- `200` - OK
- `201` - Created
- `204` - No Content
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `500` - Internal Server Error

## 9. Screenshots/Demo

### Demo URL
🌐 **Live Demo**: 

### Screenshots

![Home Page](https://via.placeholder.com/800x400?text=DevHub+Home+Page)

*Homepage displaying trending projects list*

![Project Detail](https://via.placeholder.com/800x400?text=Project+Detail+Page)

*Project detail page with comments and bookmark*

> **Note**: These are temporary images and domain. Please update with your actual images and domain.

## 10. Environment Variables

### Backend (`.env` in `backend` directory)

#### Required Variables
```env
DATABASE_URL="postgresql://admin:secret@localhost:5432/devhub_db"
JWT_SECRET="your-super-secret-jwt-key-change-in-production-at-least-32-characters"
```

#### Optional Variables
```env
# Server Configuration
FRONTEND_URL="http://localhost:3001"
PORT=3000
NODE_ENV=development

# Redis Configuration (for caching)
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_URL=redis://localhost:6379
CACHE_ENABLED=true
CACHE_TTL=3600

# Logging Configuration
LOG_LEVEL=debug
LOG_TO_FILE=false

# Google OAuth
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_CALLBACK_URL=http://localhost:3000/auth/google/callback

# GitHub OAuth
GITHUB_CLIENT_ID=your_github_client_id
GITHUB_CLIENT_SECRET=your_github_client_secret
GITHUB_CALLBACK_URL=http://localhost:3000/auth/github/callback
```

### Frontend (`.env.local` in `frontend` directory)

```env
NEXT_PUBLIC_API_URL=http://localhost:3000
NODE_ENV=development
NEXT_TELEMETRY_DISABLED=1
```

### Docker Compose

Environment variables for PostgreSQL, Redis, and pgAdmin are defined in `docker-compose.yml`:

- **PostgreSQL**:
  - `POSTGRES_USER`: admin
  - `POSTGRES_PASSWORD`: secret
  - `POSTGRES_DB`: devhub_db

- **pgAdmin**:
  - `PGADMIN_DEFAULT_EMAIL`: admin@admin.com
  - `PGADMIN_DEFAULT_PASSWORD`: admin

- **Redis**: Default configuration (no password in development)
---

**Note**: This is a project under development. Some features may be incomplete or being improved.
