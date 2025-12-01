# CI/CD Quick Start Guide

## 🚀 Quick Setup

### 1. Push to GitHub

```bash
git add .github/
git commit -m "feat: setup CI/CD pipelines with GitHub Actions"
git push origin main
```

### 2. View Workflows

Sau khi push, vào repository trên GitHub:

- **Actions tab** → Xem workflow runs
- **Security tab** → Xem security findings
- **Dependabot tab** → Xem dependency updates

## 📋 Workflows Overview

### CI Pipeline (`ci.yml`)

- ✅ Runs on: Push/PR to `main`, `master`, `develop`
- ✅ Lint & Type Check (Backend + Frontend)
- ✅ Backend Tests (Unit + E2E)
- ✅ Build Verification
- ✅ Duration: ~5-10 minutes

### Deploy Pipeline (`deploy.yml`)

- ✅ Runs on: Push to `main`/`master` or tag `v*`
- ✅ Staging: Auto-deploy on push
- ✅ Production: Deploy on version tags
- ⚠️ **Requires**: Add deployment steps for your platform

### Security Pipeline (`security.yml`)

- ✅ Runs on: Push/PR + Daily at 2 AM UTC
- ✅ NPM Audit (Backend + Frontend)
- ✅ CodeQL Analysis
- ✅ Docker Image Scan

### Dependabot (`dependabot.yml`)

- ✅ Weekly updates: Mondays 9 AM
- ✅ Auto-update npm packages
- ✅ Auto-update Docker images
- ✅ Auto-update GitHub Actions

## ⚙️ Configuration Needed

### Required Secrets (for deployment)

Repository Settings → Secrets and variables → Actions:

```bash
DATABASE_URL=postgresql://...
NEXT_PUBLIC_API_URL=https://api.yourdomain.com
```

### Optional: GitHub Environments

1. Repository Settings → Environments
2. Create: `staging`, `production`
3. Add protection rules if needed

## 🔧 Customize Deployment

Edit `.github/workflows/deploy.yml` và thêm deployment steps:

**Example: Vercel**

```yaml
- name: Deploy to Vercel
  uses: amondnet/vercel-action@v25
  with:
    vercel-token: ${{ secrets.VERCEL_TOKEN }}
```

**Example: Docker Hub**

```yaml
- name: Build and Push
  uses: docker/build-push-action@v5
  with:
    push: true
    tags: username/devhub:latest
```

## ✅ What's Working Now

- ✅ Lint & Type checking
- ✅ Automated testing
- ✅ Build verification
- ✅ Security scanning
- ✅ Dependency updates
- ⏳ Deployment (needs customization)

## 📊 Monitoring

### Check Workflow Status

```bash
# Via GitHub CLI (if installed)
gh workflow list
gh run list

# Or visit:
# https://github.com/YOUR_USERNAME/DevHub/actions
```

### Badges (add to README.md)

```markdown
![CI](https://github.com/YOUR_USERNAME/DevHub/workflows/CI/badge.svg)
![Security Scan](https://github.com/YOUR_USERNAME/DevHub/workflows/Security%20Scan/badge.svg)
```

## 🐛 Troubleshooting

### CI Fails

1. Check Actions tab → Failed workflow → View logs
2. Common issues:
   - Missing dependencies
   - Test database connection
   - Linter errors

### Dependabot Not Working

1. Settings → Code security and analysis
2. Enable "Dependency graph"
3. Enable "Dependabot alerts"
4. Enable "Dependabot security updates"

### CodeQL Not Running

1. Settings → Security → Code scanning
2. Enable CodeQL analysis
3. Or workflows will enable automatically

## 📚 Documentation

- Full docs: `.github/workflows/README.md`
- Setup guide: `CICD_SETUP.md`

## 🎉 Next Steps

1. ✅ Push workflows to GitHub
2. ✅ Wait for first CI run
3. ✅ Review security findings
4. ⏳ Customize deployment steps
5. ⏳ Add deployment secrets
6. ⏳ Enable branch protection rules

## 💡 Tips

- Always wait for CI to pass before merging
- Review security alerts weekly
- Test deployment in staging first
- Use feature branches, not direct commits to main

---

**Ready to deploy!** 🚀
