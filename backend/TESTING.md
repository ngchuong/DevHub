# Backend Unit Tests Documentation

## 📋 Overview

Backend đã được bổ sung đầy đủ unit tests cho tất cả các services chính.

## ✅ Test Coverage

### Services với Unit Tests

1. **ProjectsService** (`src/projects/projects.service.spec.ts`)
   - ✅ Create project
   - ✅ Find one public project (with caching)
   - ✅ Vote on project (upvote/downvote)
   - ✅ Update project
   - ✅ Remove project
   - ✅ Compute vote counts (with caching)

2. **UsersService** (`src/users/users.service.spec.ts`)
   - ✅ Find all users (with pagination and search)
   - ✅ Find one user (with caching)
   - ✅ Update user profile

3. **AuthService** (`src/auth/auth.service.spec.ts`)
   - ✅ Generate JWT token
   - ✅ Get current user
   - ✅ Validate OAuth user (create/link/existing)

4. **CommentsService** (`src/comments/comments.service.spec.ts`)
   - ✅ Get project comments
   - ✅ Create comment
   - ✅ Error handling (project not found)

5. **BookmarksService** (`src/bookmarks/bookmarks.service.spec.ts`)
   - ✅ Toggle bookmark (add/remove)
   - ✅ Get user bookmarks
   - ✅ Check if bookmarked

6. **AppController** (`src/app.controller.spec.ts`)
   - ✅ Get hello message
   - ✅ Get health status

## 🚀 Running Tests

### Run all tests
```bash
yarn test
```

### Run tests in watch mode
```bash
yarn test:watch
```

### Run tests with coverage
```bash
yarn test:cov
```

### Run specific test file
```bash
yarn test projects.service.spec.ts
```

### Run tests matching pattern
```bash
yarn test --testNamePattern="ProjectsService"
```

## 📊 Test Structure

### Mocking Strategy

All tests use Jest mocks for:
- **PrismaService**: Mock database operations
- **CacheService**: Mock Redis caching operations
- **JwtService**: Mock JWT token generation

### Test Organization

Each test file follows this structure:
```typescript
describe('ServiceName', () => {
  // Setup mocks and dependencies
  
  describe('methodName', () => {
    it('should do something', async () => {
      // Arrange
      // Act
      // Assert
    });
  });
});
```

## 🎯 Test Best Practices

### 1. Isolated Tests
- Each test is independent
- Mocks are reset between tests
- No shared state

### 2. Clear Test Names
- Descriptive test names
- Follow pattern: "should [expected behavior]"
- Group related tests with `describe` blocks

### 3. AAA Pattern
- **Arrange**: Setup mocks and test data
- **Act**: Execute the method being tested
- **Assert**: Verify expected outcomes

### 4. Edge Cases
- Test success scenarios
- Test error scenarios (not found, forbidden, etc.)
- Test boundary conditions

## 📈 Coverage Goals

Target coverage:
- **Statements**: > 80%
- **Branches**: > 75%
- **Functions**: > 80%
- **Lines**: > 80%

## 🔧 Mocking Examples

### Mocking PrismaService

```typescript
const mockPrismaService = {
  project: {
    findUnique: jest.fn(),
    findMany: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
};

// In test
prismaService.project.findUnique.mockResolvedValue(mockData);
```

### Mocking CacheService

```typescript
const mockCacheService = {
  get: jest.fn(),
  set: jest.fn(),
  del: jest.fn(),
  invalidate: jest.fn(),
};

// In test
cacheService.get.mockResolvedValue(cachedData);
```

## 🐛 Common Issues

### Issue: "Cannot find module"
**Solution**: Ensure all dependencies are installed
```bash
yarn install
```

### Issue: "Prisma Client not generated"
**Solution**: Generate Prisma client
```bash
yarn prisma generate
```

### Issue: Mock not working
**Solution**: Clear mocks between tests
```typescript
beforeEach(() => {
  jest.clearAllMocks();
});
```

## 📝 Adding New Tests

### Step 1: Create Test File
Create `*.spec.ts` file next to your service file.

### Step 2: Setup Test Module
```typescript
const module: TestingModule = await Test.createTestingModule({
  providers: [
    YourService,
    {
      provide: DependencyService,
      useValue: mockDependencyService,
    },
  ],
}).compile();
```

### Step 3: Write Tests
```typescript
it('should do something', async () => {
  // Arrange
  mockService.method.mockResolvedValue(mockData);
  
  // Act
  const result = await service.method();
  
  // Assert
  expect(result).toBeDefined();
  expect(mockService.method).toHaveBeenCalled();
});
```

## 🔗 Related Documentation

- [Jest Documentation](https://jestjs.io/docs/getting-started)
- [NestJS Testing](https://docs.nestjs.com/fundamentals/testing)
- [Prisma Testing Guide](https://www.prisma.io/docs/guides/testing)

## 📊 Test Results

Current status: ✅ **All tests passing**

```
Test Suites: 6 passed, 6 total
Tests:       43 passed, 43 total
```

## 🚀 CI/CD Integration

Tests run automatically in CI pipeline:
- On every pull request
- On every push to main/master/develop
- With coverage reporting
- With test results uploaded as artifacts

## 💡 Tips

1. **Write tests first** (TDD approach)
2. **Keep tests simple** - one assertion per test
3. **Test behavior, not implementation**
4. **Use descriptive names**
5. **Mock external dependencies**
6. **Test edge cases and error scenarios**

---

**Happy Testing!** 🎉
