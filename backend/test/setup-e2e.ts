// E2E test setup file
// This file runs before all E2E tests

// Set test environment variables
process.env.NODE_ENV = 'test';
process.env.DATABASE_URL = process.env.TEST_DATABASE_URL || 'postgresql://admin:secret@localhost:5432/devhub_test';
process.env.JWT_SECRET = 'test-jwt-secret-key-for-e2e-testing-only-min-32-chars';
process.env.REDIS_HOST = process.env.TEST_REDIS_HOST || 'localhost';
process.env.REDIS_PORT = process.env.TEST_REDIS_PORT || '6379';
process.env.CACHE_ENABLED = 'false'; // Disable cache in E2E tests for simplicity
