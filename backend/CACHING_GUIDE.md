# Caching Guide - Redis Implementation

Hướng dẫn sử dụng Redis caching trong DevHub backend.

## 📋 Tổng quan

DevHub sử dụng Redis để cache các dữ liệu thường xuyên được truy cập, giúp cải thiện performance đáng kể.

## 🚀 Setup

### 1. Redis Service

Redis đã được config trong `docker-compose.yml`:
- Container: `devhub_redis`
- Port: `6379`
- Persistence: AOF (Append Only File)

### 2. Environment Variables

```env
REDIS_HOST=redis
REDIS_PORT=6379
REDIS_URL=redis://redis:6379
CACHE_ENABLED=true
CACHE_TTL=3600  # Default TTL in seconds
```

## 💾 Cache Keys Pattern

### Projects
- `project:{id}` - Individual project (TTL: 1 hour)
- `projects:public:page:{page}:limit:{limit}` - Paginated public projects (TTL: 1 hour)

### Votes
- `vote:counts:{projectId}` - Vote counts for a project (TTL: 5 minutes)

### Users
- `user:{id}` - User profile (TTL: 15 minutes)

## 🔄 Cache Invalidation

Cache được tự động invalidate khi:

### Project Operations
- **Create**: Invalidate `projects:public:*`
- **Update**: Invalidate `project:{id}` và `projects:public:*`
- **Delete**: Invalidate `project:{id}`, `vote:counts:{id}`, và `projects:public:*`

### Vote Operations
- **Vote/Unvote**: Invalidate `vote:counts:{projectId}` và `project:{projectId}`

### User Operations
- **Update Profile**: Invalidate `user:{userId}`

## 📊 Cache TTLs

| Cache Type | TTL | Reason |
|------------|-----|--------|
| Popular Projects | 1 hour | Rarely changes, high traffic |
| Individual Project | 1 hour | Moderate change frequency |
| Vote Counts | 5 minutes | Changes frequently with votes |
| User Profile | 15 minutes | Changes occasionally |

## 🛠️ Sử dụng Cache Service

### Basic Usage

```typescript
import { CacheService } from '../common/cache/cache.service';

constructor(private readonly cache: CacheService) {}

// Get from cache
const value = await this.cache.get<MyType>('key');

// Set in cache
await this.cache.set('key', value, 3600); // TTL in seconds

// Get or set pattern
const result = await this.cache.getOrSet(
  'key',
  async () => {
    // Fetch from database
    return await this.db.findMany();
  },
  3600, // TTL
);

// Invalidate cache
await this.cache.del('key');
await this.cache.invalidate('pattern:*');
```

## 📈 Monitoring

### Check Redis Status

```bash
# Check if Redis is running
docker exec -it devhub_redis redis-cli ping

# List all cache keys
docker exec -it devhub_redis redis-cli keys "*"

# Get cache statistics
docker exec -it devhub_redis redis-cli info stats

# Monitor cache operations in real-time
docker exec -it devhub_redis redis-cli monitor

# Get memory usage
docker exec -it devhub_redis redis-cli info memory
```

### Cache Performance

Monitor cache hit rates để optimize TTLs:

```bash
# Get cache hits/misses
docker exec -it devhub_redis redis-cli info stats | grep keyspace
```

## ⚙️ Configuration

### Disable Caching

Set environment variable:
```env
CACHE_ENABLED=false
```

Khi cache disabled, tất cả cache operations sẽ return null và không throw errors.

### Adjust TTLs

Có thể điều chỉnh TTLs trong code:

```typescript
// In ProjectsService
private readonly CACHE_TTL_PROJECT = 3600; // 1 hour
private readonly CACHE_TTL_VOTE_COUNTS = 300; // 5 minutes
private readonly CACHE_TTL_POPULAR_PROJECTS = 3600; // 1 hour
```

## 🔍 Troubleshooting

### Redis Connection Failed

Nếu Redis không kết nối được, cache sẽ tự động disable và log warning. Ứng dụng vẫn hoạt động bình thường nhưng không có caching.

### Cache Not Working

1. Kiểm tra Redis container đang chạy:
   ```bash
   docker-compose ps redis
   ```

2. Kiểm tra environment variables:
   ```bash
   docker-compose exec backend env | grep REDIS
   ```

3. Check logs:
   ```bash
   docker-compose logs backend | grep -i redis
   ```

### Cache Memory Issues

Nếu Redis hết memory:
1. Tăng Redis memory limit trong docker-compose
2. Giảm TTL cho các caches lớn
3. Implement cache eviction policy (LRU)

## 📝 Best Practices

1. **Always handle cache failures gracefully** - Cache không phải critical path
2. **Set appropriate TTLs** - Balance giữa freshness và performance
3. **Invalidate on writes** - Đảm bảo data consistency
4. **Monitor cache hit rates** - Optimize dựa trên metrics
5. **Use cache patterns** - Invalidate related caches together

## 🚀 Production Recommendations

1. **Redis Cluster**: Setup Redis cluster cho high availability
2. **Cache Warming**: Pre-populate cache cho popular content
3. **Cache Analytics**: Track hit/miss rates với monitoring tools
4. **Memory Limits**: Set max memory và eviction policy
5. **Backup**: Enable Redis persistence (AOF/RDB)
