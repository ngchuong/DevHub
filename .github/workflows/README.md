# CI/CD Workflows

Tài liệu này mô tả các GitHub Actions workflows được setup cho DevHub project.

## 📋 Workflows Overview

### 1. CI Workflow (`.github/workflows/ci.yml`)

**Trigger**: Push hoặc PR vào branches `master`, `main`, `develop`

**Jobs:**
- ✅ **Lint & Type Check**: ESLint và TypeScript type checking cho backend và frontend
- ✅ **Backend Tests**: Unit tests và E2E tests với PostgreSQL và Redis services
- ✅ **Backend Build**: Build verification và artifact upload
- ✅ **Frontend Build**: Next.js build verification
- ✅ **Docker Build**: Test Docker image builds (chỉ chạy trên PR)

**Duration**: ~5-10 phút

### 2. Deploy Workflow (`.github/workflows/deploy.yml`)

**Trigger**: 
- Push vào `master`/`main` branch → Deploy to staging
- Tag `v*` → Deploy to production
- Manual workflow dispatch

**Jobs:**
- ✅ **Deploy Backend**: Build và deploy backend service
- ✅ **Deploy Frontend**: Build và deploy frontend
- ✅ **Deploy Database Migrations**: Run Prisma migrations
- ✅ **Deployment Summary**: Tạo summary report

**Environment Protection**: 
- Sử dụng GitHub Environments để protect staging và production
- Yêu cầu manual approval cho production deployments (nếu config)

### 3. Security Workflow (`.github/workflows/security.yml`)

**Trigger**: 
- Push/PR vào `master`, `main`, `develop`
- Scheduled daily at 2 AM UTC

**Jobs:**
- ✅ **Dependency Review**: Review dependencies trong PRs
- ✅ **NPM Audit**: Scan backend và frontend dependencies
- ✅ **CodeQL Analysis**: Static code analysis cho security vulnerabilities
- ✅ **Docker Scan**: Scan Docker images với Trivy

**Reports**: 
- Security findings được upload lên GitHub Security tab
- SARIF format cho CodeQL và Trivy

### 4. Dependabot Configuration (`.github/dependabot.yml`)

**Features:**
- ✅ Auto-update npm dependencies (backend & frontend)
- ✅ Auto-update Docker images
- ✅ Auto-update GitHub Actions
- ✅ Group updates (production vs development)
- ✅ Weekly schedule (Mondays at 9 AM)
- ✅ Limit 5 open PRs at a time
- ✅ Ignore major version updates (manual review)

## 🚀 Setup Instructions

### 1. Required Secrets

Thêm các secrets vào GitHub repository settings:

**For CI/CD:**
- `DATABASE_URL` - Production database connection string
- `NEXT_PUBLIC_API_URL` - Frontend API URL

**For Deployment (tùy platform):**
- Docker Hub, AWS, GCP, Azure credentials (nếu cần)
- Deployment keys hoặc tokens

### 2. Enable GitHub Environments (Optional)

1. Go to repository Settings → Environments
2. Create environments: `staging`, `production`
3. Add protection rules (required reviewers, deployment branches)
4. Add environment-specific secrets

### 3. Enable CodeQL (Optional)

1. Go to repository Settings → Security → Code scanning
2. Enable CodeQL analysis
3. Workflow sẽ tự động chạy

### 4. Enable Dependency Review (Already enabled)

Dependency Review action tự động enabled nếu workflow có job này.

## 📊 Workflow Status Badges

Thêm vào README.md:

```markdown
![CI](https://github.com/username/DevHub/workflows/CI/badge.svg)
![Security Scan](https://github.com/username/DevHub/workflows/Security%20Scan/badge.svg)
```

## 🔧 Customization

### Modify Test Commands

Edit `.github/workflows/ci.yml`:
```yaml
- name: Run unit tests
  run: yarn test --coverage --maxWorkers=2
```

### Add Custom Deployment Steps

Edit `.github/workflows/deploy.yml`:
```yaml
- name: Deploy to AWS
  run: |
    # Your deployment commands
    aws s3 sync ...
```

### Adjust Security Scan Frequency

Edit `.github/workflows/security.yml`:
```yaml
schedule:
  - cron: '0 2 * * *'  # Daily at 2 AM UTC
```

## 📈 Monitoring

### View Workflow Runs

1. Go to repository → Actions tab
2. Click on workflow name để xem runs
3. Click on specific run để xem logs và artifacts

### View Security Findings

1. Go to repository → Security tab
2. View Dependabot alerts, Code scanning alerts
3. Review và fix vulnerabilities

## 🐛 Troubleshooting

### CI Fails

1. Check logs trong Actions tab
2. Verify test database connection
3. Check dependencies installation

### Deployment Fails

1. Verify secrets được set correctly
2. Check deployment permissions
3. Review deployment logs

### Security Scan Issues

1. Review security findings
2. Update vulnerable dependencies
3. Review CodeQL alerts

## 📝 Best Practices

1. ✅ **Don't skip CI**: Always wait for CI to pass before merging
2. ✅ **Review security alerts**: Fix high/critical vulnerabilities
3. ✅ **Test locally first**: Run tests và lint locally trước khi push
4. ✅ **Use feature branches**: Don't push directly to main/master
5. ✅ **Review Dependabot PRs**: Automated updates cần review

## 🔗 Resources

- [GitHub Actions Documentation](https://docs.github.com/en/actions)
- [Dependabot Documentation](https://docs.github.com/en/code-security/dependabot)
- [CodeQL Documentation](https://codeql.github.com/docs/)
- [Docker Buildx](https://docs.docker.com/build/buildx/)
