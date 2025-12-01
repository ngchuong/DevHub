# API Troubleshooting Guide

Nếu bạn không thể call API, hãy kiểm tra các điểm sau:

## 1. Kiểm tra Server có đang chạy không

```bash
# Start server
cd backend
yarn start:dev

# Hoặc production mode
yarn start:prod
```

Server sẽ chạy tại: `http://localhost:3000`

## 2. Kiểm tra Build

```bash
cd backend
yarn build
```

Nếu build thành công, sẽ không có lỗi.

## 3. Kiểm tra Environment Variables

Tạo file `.env` trong thư mục `backend/` với:

```env
DATABASE_URL=postgresql://admin:secret@localhost:5432/devhub_db
JWT_SECRET=your-secret-key-at-least-32-characters-long
FRONTEND_URL=http://localhost:3001
PORT=3000
NODE_ENV=development
```

## 4. Kiểm tra Database Connection

```bash
# Kiểm tra PostgreSQL có đang chạy không
docker-compose ps

# Hoặc start database
docker-compose up -d postgres
```

## 5. Kiểm tra CORS

Nếu gọi từ frontend, đảm bảo:
- Frontend URL match với `FRONTEND_URL` trong `.env`
- CORS đã được config trong `main.ts`

## 6. Kiểm tra Logs

Xem logs của server để tìm lỗi:

```bash
# Nếu dùng docker-compose
docker-compose logs -f backend

# Hoặc xem log files
cat backend/logs/error.log
cat backend/logs/combined.log
```

## 7. Test API với cURL

```bash
# Test health endpoint
curl http://localhost:3000/health

# Test hello endpoint
curl http://localhost:3000/

# Test Swagger
curl http://localhost:3000/api
```

## 8. Common Errors

### Error: "Cannot connect to database"
- Kiểm tra PostgreSQL có đang chạy
- Kiểm tra `DATABASE_URL` trong `.env`
- Kiểm tra network nếu dùng Docker

### Error: "Missing required environment variables"
- Kiểm tra `.env` file có đầy đủ variables không
- Đảm bảo `JWT_SECRET` có ít nhất 32 ký tự

### Error: CORS
- Kiểm tra `FRONTEND_URL` trong `.env` match với frontend URL
- Xem logs để biết origin nào bị block

### Error: 401 Unauthorized
- Kiểm tra JWT token có hợp lệ không
- Kiểm tra token có expired không (2 hours)
- Đảm bảo format: `Bearer <token>`

## 9. Swagger Documentation

Truy cập Swagger UI tại:
```
http://localhost:3000/api
```

## 10. Debug Mode

Chạy server ở debug mode:

```bash
yarn start:debug
```

## 11. Reset Database (nếu cần)

```bash
# Xóa và tạo lại database
docker-compose down -v
docker-compose up -d
cd backend
yarn prisma migrate dev
yarn prisma db seed
```

## 12. Kiểm tra Dependencies

```bash
# Reinstall dependencies
cd backend
rm -rf node_modules yarn.lock
yarn install
```

## 13. Port Conflicts

Nếu port 3000 đã được sử dụng:

```bash
# Kiểm tra process nào đang dùng port 3000
lsof -i :3000

# Kill process hoặc đổi PORT trong .env
PORT=3001 yarn start:dev
```

## 14. Windows-specific Issues

Nếu trên Windows và gặp vấn đề với path hoặc line endings:

```bash
# Chạy với WSL hoặc Git Bash
# Hoặc set trong package.json:
"scripts": {
  "start:dev": "cross-env NODE_ENV=development nest start --watch"
}
```

## Liên hệ

Nếu vẫn gặp vấn đề, cung cấp:
1. Error message đầy đủ
2. Logs từ server
3. Request details (URL, method, headers, body)
4. Environment (OS, Node version, etc.)
