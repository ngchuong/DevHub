# Docker Setup Guide - DevHub

Hướng dẫn chạy DevHub với Docker cho môi trường Development hoặc Production.

## ⚠️ Lưu ý quan trọng

Cả hai môi trường sử dụng **cùng container names và ports**, nên bạn chỉ có thể chạy **một môi trường tại một thời điểm**.

## 🚀 Môi trường Development

**Ports:**

- Frontend: `http://localhost:3001`
- Backend API: `http://localhost:3000`
- PostgreSQL: `localhost:5432`
- Redis: `localhost:6379`
- PgAdmin: `http://localhost:8080`

**Chạy Development:**

```bash
# Stop production nếu đang chạy
docker-compose -f docker-compose.prod.yml down

# Start development
docker-compose up -d

# Xem logs
docker-compose logs -f

# Stop development
docker-compose down
```

**Đặc điểm:**

- Hot reload (code changes tự động reload)
- Volumes mount để sync code
- Có Redis và PgAdmin
- Debug mode enabled

## 🏭 Môi trường Production

**Ports:**

- Frontend: `http://localhost:3001`
- Backend API: `http://localhost:3000`
- PostgreSQL: `localhost:5432`

**Chạy Production:**

```bash
# Stop development nếu đang chạy
docker-compose down

# Build và start production
docker-compose -f docker-compose.prod.yml up -d --build

# Xem logs
docker-compose -f docker-compose.prod.yml logs -f

# Stop production
docker-compose -f docker-compose.prod.yml down
```

**Đặc điểm:**

- Code được build vào image (optimized)
- Không có hot reload
- Không có Redis và PgAdmin
- Production mode

## 📋 Quick Commands

### Development

```bash
# Start
docker-compose up -d

# Stop
docker-compose down

# Rebuild
docker-compose build --no-cache
docker-compose up -d

# Logs
docker-compose logs -f [service_name]
```

### Production

```bash
# Start
docker-compose -f docker-compose.prod.yml up -d --build

# Stop
docker-compose -f docker-compose.prod.yml down

# Rebuild
docker-compose -f docker-compose.prod.yml build --no-cache
docker-compose -f docker-compose.prod.yml up -d

# Logs
docker-compose -f docker-compose.prod.yml logs -f [service_name]
```

## 🔍 Kiểm tra trạng thái

```bash
# Xem tất cả containers
docker ps

# Kiểm tra containers của development
docker-compose ps

# Kiểm tra containers của production
docker-compose -f docker-compose.prod.yml ps

# Xem logs của một service cụ thể
docker logs devhub_backend -f
docker logs devhub_frontend -f
```

## 🛠️ Troubleshooting

### Port đã được sử dụng

```bash
# Tìm process đang dùng port
lsof -ti:3000
lsof -ti:3001
lsof -ti:5432

# Kill process
kill -9 $(lsof -ti:3000)
```

### Container không start

```bash
# Xem logs để tìm lỗi
docker-compose logs [service_name]

# Rebuild từ đầu
docker-compose down -v
docker-compose build --no-cache
docker-compose up -d
```

### Database connection issues

```bash
# Kiểm tra database có chạy không
docker ps | grep postgres

# Restart database
docker-compose restart postgres
```

### Xóa tất cả và bắt đầu lại

```bash
# Development
docker-compose down -v
docker-compose up -d --build

# Production
docker-compose -f docker-compose.prod.yml down -v
docker-compose -f docker-compose.prod.yml up -d --build
```

## 📝 Environment Variables

### Development

- `NODE_ENV=development`
- `NEXT_PUBLIC_API_URL=http://localhost:3000`
- `FRONTEND_URL=http://localhost:3001`
- Có Redis caching
- Debug logging enabled

### Production

- `NODE_ENV=production`
- `NEXT_PUBLIC_API_URL=http://localhost:3000` (build-time)
- `FRONTEND_URL=http://localhost:3001`
- Không có Redis
- Production logging

## 🔄 Chuyển đổi giữa Dev và Production

```bash
# Từ Development sang Production
docker-compose down
docker-compose -f docker-compose.prod.yml up -d --build

# Từ Production sang Development
docker-compose -f docker-compose.prod.yml down
docker-compose up -d
```
