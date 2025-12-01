# Database Optimization Documentation

Tài liệu này mô tả các tối ưu hóa database đã được implement.

## ✅ Đã hoàn thành

### 1. Redis Caching

**Cache Service**: `src/common/cache/cache.service.ts`

**Các loại cache đã implement:**

#### Popular Projects Cache

- **Cache key pattern**: `projects:public:page:{page}:limit:{limit}`
- **TTL**: 1 hour (3600 seconds)
- **Khi nào invalidate**: Khi có project mới được tạo, update, hoặc delete

#### Individual Project Cache

- **Cache key pattern**: `project:{id}`
- **TTL**: 1 hour (3600 seconds)
- **Khi nào invalidate**: Khi project được update hoặc delete

#### Vote Counts Cache

- **Cache key pattern**: `vote:counts:{projectId}`
- **TTL**: 5 minutes (300 seconds)
- **Khi nào invalidate**: Khi có vote mới/update/delete

#### User Profiles Cache

- **Cache key pattern**: `user:{id}`
- **TTL**: 15 minutes (900 seconds)
- **Khi nào invalidate**: Khi user profile được update

**Cache Invalidation Strategy:**

- Project CRUD operations → Invalidate `projects:public:*` và `project:{id}`
- Vote operations → Invalidate `vote:counts:{projectId}` và `project:{id}`
- User update → Invalidate `user:{userId}`

### 2. Database Indexes

Đã thêm các indexes sau vào Prisma schema:

#### Project Model

```prisma
@@index([authorId, createdAt(sort: Desc)])  // Composite index cho user projects
@@index([createdAt(sort: Desc)])            // Index cho sorting by date
@@index([title])                            // Index cho search by title
```

#### Comment Model

```prisma
@@index([projectId, createdAt(sort: Desc)]) // Composite index cho project comments
@@index([authorId])                         // Index cho user comments
```

#### Bookmark Model

```prisma
@@index([userId])                           // Index cho user bookmarks
@@index([projectId])                        // Index cho project bookmarks
@@index([userId, createdAt(sort: Desc)])    // Composite index cho user bookmarks sorted
```

#### User Model

```prisma
@@index([username])                         // Index cho search by username
@@index([email])                            // Index cho search by email
@@index([createdAt(sort: Desc)])            // Index cho sorting by date
```

#### ProjectVote Model

```prisma
@@index([projectId])                        // Index cho vote counts
@@index([userId])                           // Index cho user votes
```

### 3. Connection Pooling

**Configuration**: Trong `DATABASE_URL` với query parameters:

```
postgresql://user:password@host:port/db?connection_limit=10&pool_timeout=20
```

- **connection_limit**: 10 connections (có thể tăng lên tùy nhu cầu)
- **pool_timeout**: 20 seconds timeout

**Prisma Configuration**: Đã thêm logging và error handling trong `PrismaService`

### 4. Query Optimization

- Sử dụng `Promise.all()` cho parallel queries
- Selective field queries (`select`) thay vì fetch tất cả fields
- Batch vote counts computation thay vì query từng project

## 📊 Cache Statistics

### Cache Hit/Miss Tracking

Để track cache performance, có thể thêm logging:

```typescript
// In CacheService
async getOrSet<T>(key: string, fetcher: () => Promise<T>, ttl?: number): Promise<T> {
  const cached = await this.get<T>(key);
  if (cached !== null) {
    // Cache hit
    return cached;
  }

  // Cache miss
  const value = await fetcher();
  await this.set(key, value, ttl);
  return value;
}
```

## 🔧 Configuration

### Environment Variables

```env
# Redis Configuration
REDIS_HOST=redis
REDIS_PORT=6379
REDIS_URL=redis://redis:6379

# Cache Configuration
CACHE_ENABLED=true
CACHE_TTL=3600  # Default TTL in seconds

# Database Connection Pooling
DATABASE_URL=postgresql://admin:secret@postgres:5432/devhub_db?connection_limit=10&pool_timeout=20
```

## 📈 Performance Improvements

### Expected Performance Gains

1. **Popular Projects List**:
   - Before: ~200-500ms (database query)
   - After: ~5-20ms (Redis cache)
   - **Improvement**: ~90% faster

2. **User Profiles**:
   - Before: ~50-100ms (database query)
   - After: ~5-10ms (Redis cache)
   - **Improvement**: ~85% faster

3. **Vote Counts**:
   - Before: ~100-200ms (aggregation query)
   - After: ~5-15ms (Redis cache)
   - **Improvement**: ~90% faster

4. **Search Queries**:
   - Indexes cải thiện search performance: ~50-70% faster
   - Composite indexes cho filter + sort: ~60-80% faster

## 🔍 Monitoring

### Redis Cache Monitoring

```bash
# Check Redis connection
docker exec -it devhub_redis redis-cli ping

# Check cache keys
docker exec -it devhub_redis redis-cli keys "*"

# Get cache statistics
docker exec -it devhub_redis redis-cli info stats

# Monitor cache in real-time
docker exec -it devhub_redis redis-cli monitor
```

### Database Query Performance

Để monitor slow queries, có thể enable query logging trong PostgreSQL:

```sql
-- Enable slow query log
ALTER DATABASE devhub_db SET log_min_duration_statement = 1000; -- Log queries > 1s
```

## 🚀 Next Steps

### Recommended Improvements

1. **Cache Warming**: Pre-populate cache cho popular content
2. **Cache Statistics**: Track hit/miss rates
3. **Read Replicas**: Setup PostgreSQL read replicas cho scaling
4. **Query Analysis**: Use `EXPLAIN ANALYZE` để optimize queries
5. **Full-text Search**: Implement Elasticsearch hoặc PostgreSQL full-text search

## 📝 Migration Guide

### Apply New Indexes

Sau khi update schema, tạo migration:

```bash
cd backend
yarn prisma migrate dev --name add_database_indexes
```

Hoặc trong production:

```bash
yarn prisma migrate deploy
```

## ⚠️ Notes

- **Cache TTLs**: Có thể điều chỉnh TTLs dựa trên nhu cầu
- **Cache Memory**: Monitor Redis memory usage
- **Index Maintenance**: Indexes tăng write overhead nhẹ nhưng cải thiện read performance đáng kể
- **Connection Pool**: Điều chỉnh `connection_limit` dựa trên database capacity

## 🔗 Related Documentation

- [Prisma Indexes](https://www.prisma.io/docs/concepts/components/prisma-schema/indexes)
- [Redis Best Practices](https://redis.io/topics/faq)
- [PostgreSQL Connection Pooling](https://www.postgresql.org/docs/current/runtime-config-connection.html)
