# CI/CD Setup Guide

## ✅ Đã hoàn thành

### 1. GitHub Actions Workflows

Đã tạo 3 workflows chính:

#### 📦 CI Workflow (`.github/workflows/ci.yml`)
- ✅ Lint & Type Check cho backend và frontend
- ✅ Backend unit tests với PostgreSQL và Redis services
- ✅ Backend build verification
- ✅ Frontend build verification
- ✅ Docker build test (trên PR)
- ✅ Code coverage reporting

#### 🚀 Deploy Workflow (`.github/workflows/deploy.yml`)
- ✅ Automated deployment cho backend
- ✅ Automated deployment cho frontend
- ✅ Database migrations deployment
- ✅ Support staging và production environments
- ✅ Manual workflow dispatch

#### 🔒 Security Workflow (`.github/workflows/security.yml`)
- ✅ NPM audit cho backend và frontend
- ✅ CodeQL static analysis
- ✅ Docker image scanning với Trivy
- ✅ Dependency review trên PRs
- ✅ Scheduled daily security scans

### 2. Dependabot Configuration

- ✅ Auto-update npm dependencies (backend & frontend)
- ✅ Auto-update Docker images
- ✅ Auto-update GitHub Actions
- ✅ Weekly schedule (Mondays at 9 AM)
- ✅ Grouped updates
- ✅ Limit 5 open PRs

## 📁 Files Created

```
.github/
├── workflows/
│   ├── ci.yml           # Continuous Integration
│   ├── deploy.yml       # Deployment automation
│   └── security.yml     # Security scanning
├── dependabot.yml       # Dependency updates
└── workflows/
    └── README.md        # Documentation
```

## 🚀 Next Steps

### 1. Push to GitHub

```bash
git add .github/
git commit -m "feat: setup CI/CD pipelines"
git push origin main
```

### 2. Configure GitHub Secrets

Vào repository Settings → Secrets and variables → Actions, thêm:

**Required for CI:**
- Không cần secrets cho CI (sử dụng test services)

**Required for Deployment:**
- `DATABASE_URL` - Production database URL
- `NEXT_PUBLIC_API_URL` - Frontend API URL
- (Thêm credentials cho deployment platform của bạn)

### 3. Enable GitHub Environments (Optional)

1. Repository Settings → Environments
2. Tạo environments: `staging`, `production`
3. Add protection rules nếu cần

### 4. Customize Deployment Steps

Edit `.github/workflows/deploy.yml` và thêm deployment commands cho platform của bạn:

**Ví dụ cho Vercel:**
```yaml
- name: Deploy to Vercel
  uses: amondnet/vercel-action@v25
  with:
    vercel-token: ${{ secrets.VERCEL_TOKEN }}
    vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
    vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
```

**Ví dụ cho Docker Hub:**
```yaml
- name: Push to Docker Hub
  uses: docker/build-push-action@v5
  with:
    context: ./backend
    push: true
    tags: username/devhub-backend:latest
    username: ${{ secrets.DOCKER_USERNAME }}
    password: ${{ secrets.DOCKER_PASSWORD }}
```

## 📊 Workflow Status

Sau khi push, bạn có thể:
1. Xem workflow runs trong Actions tab
2. Xem security findings trong Security tab
3. Xem Dependabot PRs tự động được tạo

## 🔍 Testing Workflows Locally

### Test với Act (Optional)

```bash
# Install act
brew install act

# Run CI workflow locally
act push

# Run specific job
act -j backend-tests
```

## 📝 Notes

### CI Workflow
- Tests chạy với PostgreSQL và Redis services
- Build artifacts được lưu 7 ngày
- Code coverage được upload lên Codecov (nếu enabled)

### Deploy Workflow
- Staging: Deploy khi push vào main/master
- Production: Deploy khi tag `v*` được tạo
- Migrations chạy sau backend deployment

### Security Workflow
- NPM audit: Moderate+ severity
- CodeQL: JavaScript và TypeScript
- Daily scans: 2 AM UTC

### Dependabot
- Weekly updates: Mondays 9 AM
- Ignore major versions (manual review)
- Group minor/patch updates

## 🎯 Benefits

1. ✅ **Automated Testing**: Catch bugs trước khi merge
2. ✅ **Automated Deployment**: Deploy với confidence
3. ✅ **Security Scanning**: Find vulnerabilities sớm
4. ✅ **Dependency Updates**: Keep dependencies updated
5. ✅ **Code Quality**: Enforce linting và type checking

## 🔗 Documentation

Xem chi tiết trong `.github/workflows/README.md`

## ⚠️ Important Notes

1. **Database Migrations**: Đảm bảo migrations được test kỹ trước khi deploy
2. **Environment Variables**: Set all required secrets
3. **Branch Protection**: Enable branch protection rules để require CI pass
4. **Review PRs**: Luôn review Dependabot và security PRs

## 🎉 Ready to Use!

CI/CD pipeline đã sẵn sàng. Push code lên GitHub và workflows sẽ tự động chạy!
