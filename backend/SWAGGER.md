# Swagger API Documentation

DevHub API documentation is available at `/api` endpoint when the server is running.

## Accessing the Documentation

### Development
```
http://localhost:3000/api
```

### Production
```
https://your-api-domain.com/api
```

## Features

- ✅ Complete API endpoint documentation
- ✅ Request/Response schemas
- ✅ JWT Bearer authentication support
- ✅ Try-it-out functionality
- ✅ Auto-generated from code decorators

## Authentication

Most endpoints require JWT Bearer authentication:

1. Get a JWT token by logging in via OAuth (Google/GitHub)
2. Click the "Authorize" button in Swagger UI
3. Enter: `Bearer <your-token>`
4. Or click the lock icon next to protected endpoints

## API Endpoints

### Auth (`/auth`)
- `GET /auth/me` - Get current user (protected)
- `POST /auth/logout` - Logout (public)
- OAuth endpoints (excluded from Swagger)

### Users (`/users`)
- `GET /users` - List all users (public)
- `GET /users/:id` - Get user by ID (public)
- `GET /users/me` - Get current user profile (protected)
- `PATCH /users/me` - Update current user profile (protected)

### Projects (`/projects`) - Protected
- `POST /projects` - Create new project
- `GET /projects` - List user's projects
- `GET /projects/:id` - Get project by ID
- `PATCH /projects/:id` - Update project
- `DELETE /projects/:id` - Delete project

### Posts (`/posts`) - Public
- `GET /posts` - List all public projects
- `GET /posts/:id` - Get public project by ID
- `POST /posts/:id/view` - Increment view count
- `POST /posts/:id/vote` - Vote on project (protected)

### Comments (`/comments`)
- `GET /projects/:projectId/comments` - Get project comments (public)
- `POST /comments` - Create comment (protected)

### Bookmarks (`/bookmarks`) - Protected
- `GET /bookmarks` - Get user's bookmarks
- `POST /projects/:projectId/bookmark` - Toggle bookmark
- `GET /projects/:projectId/bookmarked` - Check if bookmarked

## Adding New Endpoints to Swagger

### 1. Add decorators to Controller

```typescript
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('my-resource')
@Controller('my-resource')
export class MyController {
  @Get()
  @ApiOperation({ summary: 'Get all items' })
  @ApiResponse({ status: 200, description: 'Returns list of items' })
  findAll() {
    // ...
  }
}
```

### 2. Add ApiProperty to DTOs

```typescript
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateItemDto {
  @ApiProperty({
    description: 'Item name',
    example: 'My Item',
    minLength: 3,
    maxLength: 100,
  })
  name: string;

  @ApiPropertyOptional({
    description: 'Optional description',
    example: 'Item description',
  })
  description?: string;
}
```

### 3. For Protected Endpoints

```typescript
@UseGuards(AuthenticatedGuard)
@ApiBearerAuth('JWT-auth')
@Get('protected')
async protectedEndpoint() {
  // ...
}
```

## Swagger Configuration

Swagger is configured in `src/main.ts`:

```typescript
const config = new DocumentBuilder()
  .setTitle('DevHub API')
  .setDescription('RESTful API documentation')
  .setVersion('1.0')
  .addBearerAuth(/* JWT config */)
  .build();
```

## Best Practices

1. **Always add ApiOperation** - Describe what the endpoint does
2. **Add ApiResponse** - Document all possible responses
3. **Use ApiProperty** - Document DTO properties
4. **Tag endpoints** - Group related endpoints with `@ApiTags()`
5. **Mark protected endpoints** - Use `@ApiBearerAuth()`
6. **Provide examples** - Help users understand the API

## Troubleshooting

### Swagger not showing up
- Check if server is running
- Visit `/api` endpoint directly
- Check console for errors

### Authentication not working
- Ensure token format: `Bearer <token>`
- Check token hasn't expired (2 hours)
- Verify endpoint requires authentication

### Missing documentation
- Add Swagger decorators to controllers
- Add ApiProperty to DTOs
- Restart server to see changes

## Exporting OpenAPI Spec

You can export the OpenAPI specification:

```bash
# Get JSON spec
curl http://localhost:3000/api-json > swagger.json

# Get YAML spec
curl http://localhost:3000/api-yaml > swagger.yaml
```

## Integration with Other Tools

### Postman
1. Export OpenAPI spec from `/api-json`
2. Import into Postman
3. All endpoints will be imported with documentation

### Insomnia
1. Export OpenAPI spec
2. Import into Insomnia
3. Use "Generate Collection" feature

## Future Improvements

- [ ] Add more detailed examples
- [ ] Add request/response examples
- [ ] Add error response schemas
- [ ] Add rate limit documentation
- [ ] Add pagination documentation
- [ ] Add filtering/sorting documentation
