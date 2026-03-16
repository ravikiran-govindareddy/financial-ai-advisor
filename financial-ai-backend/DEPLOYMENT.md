# FinancialAI — Deployment Guide

## Architecture Overview

```
GitHub (main/develop)
        │
        ▼
GitHub Actions CI/CD
  - Builds Docker images
  - Pushes to Azure Container Registry (ACR)
  - Updates image tags in k8s/ manifests
        │
        ▼
ArgoCD (GitOps)
  - Watches Git repo for manifest changes
  - Auto-syncs to AKS cluster
        │
        ▼
Azure Kubernetes Service (AKS)
  ├── Namespace: financial-ai-dev   (dev environment)
  └── Namespace: financial-ai       (prod environment)
```

## Environments

| Environment | Branch    | Frontend URL                        | Backend URL                        |
|-------------|-----------|-------------------------------------|------------------------------------|
| Dev         | `develop` | `https://dev-app.<YOUR_DOMAIN>/financialai` | `https://dev-api.<YOUR_DOMAIN>/financialai` |
| Prod        | `main`    | `https://app.<YOUR_DOMAIN>/financialai`     | `https://api.<YOUR_DOMAIN>/financialai`     |

## Project Structure

```
financial-ai/
├── Dockerfile                      ← Backend Docker image
├── .dockerignore
├── k8s/
│   ├── base/                       ← Shared Kubernetes manifests
│   │   ├── namespace.yaml
│   │   ├── backend/
│   │   │   ├── configmap.yaml
│   │   │   ├── secret.yaml
│   │   │   ├── deployment.yaml
│   │   │   ├── service.yaml
│   │   │   └── hpa.yaml
│   │   ├── frontend/
│   │   │   ├── configmap.yaml
│   │   │   ├── deployment.yaml
│   │   │   ├── service.yaml
│   │   │   └── hpa.yaml
│   │   ├── ingress.yaml
│   │   └── kustomization.yaml
│   └── overlays/
│       ├── dev/                    ← Dev overrides (1 replica, lower resources)
│       └── prod/                   ← Prod overrides (2 replicas, higher resources)
├── argocd/
│   ├── dev-app.yaml                ← ArgoCD App for dev
│   └── prod-app.yaml               ← ArgoCD App for prod
├── azure/
│   └── aks-setup.sh                ← One-time AKS bootstrap script
└── .github/workflows/
    └── ci-cd.yml                   ← GitHub Actions pipeline

financial-ai-frontend/
├── Dockerfile                      ← Frontend Docker image
└── .dockerignore
```

## One-Time Setup

### Step 1 — Prerequisites
```bash
# Install Azure CLI
https://learn.microsoft.com/en-us/cli/azure/install-azure-cli

# Log in to Azure
az login

# Install kubectl, helm
# https://kubernetes.io/docs/tasks/tools/
# https://helm.sh/docs/intro/install/
```

### Step 2 — Run Bootstrap Script
```bash
# Edit azure/aks-setup.sh — fill in YOUR_DOMAIN, YOUR_EMAIL, GITHUB_ORG
# Then run from the financial-ai directory:
chmod +x azure/aks-setup.sh
./azure/aks-setup.sh
```

### Step 3 — Fill in Kubernetes Secrets
Edit `k8s/base/backend/secret.yaml` with real values, then apply:
```bash
# For dev namespace
kubectl apply -f k8s/base/backend/secret.yaml -n financial-ai-dev

# For prod namespace
kubectl apply -f k8s/base/backend/secret.yaml -n financial-ai
```
> **Tip:** Use Azure Key Vault + Secrets Store CSI Driver in production
> instead of storing secrets directly in Kubernetes.

### Step 4 — Set GitHub Actions Secrets
Go to: `GitHub → Settings → Secrets and variables → Actions`

| Secret               | Value                                                         |
|----------------------|---------------------------------------------------------------|
| `ACR_REGISTRY`       | Full ACR hostname, e.g. `myregistry.azurecr.io`              |
| `ACR_USERNAME`       | Azure Container Registry username                             |
| `ACR_PASSWORD`       | Azure Container Registry password                             |
| `GOOGLE_CLIENT_ID`   | Google OAuth 2.0 Client ID                                    |
| `PROD_API_URL`       | Production backend URL, e.g. `https://api.example.com/financialai` |
| `DEV_API_URL`        | Dev backend URL, e.g. `https://dev-api.example.com/financialai`    |
| `BACKEND_REPO_PAT`   | GitHub Personal Access Token with `repo` write scope          |
| `BACKEND_REPO_URL`   | Backend repo host+path, e.g. `github.com/your-org/financial-ai-backend.git` |

Get ACR credentials:
```bash
az acr credential show --name <YOUR-ACR-NAME>
```

### Step 5 — Replace Placeholders
Search and replace `<YOUR_DOMAIN>`, `<ACR_NAME>`, `<YOUR_GITHUB_ORG>` in all k8s manifests:
```bash
# Replace <YOUR_DOMAIN>
find k8s/ argocd/ -type f -exec sed -i 's/<YOUR_DOMAIN>/financialai.example.com/g' {} +

# Replace <ACR_NAME>
find k8s/ -type f -exec sed -i 's/<ACR_NAME>/financialairegistry/g' {} +

# Replace GitHub org
find argocd/ -type f -exec sed -i 's/<YOUR_GITHUB_ORG>/your-org/g' {} +
```

## Deployment Flow (after setup)

```
# Deploy to dev → push to develop branch
git push origin develop

# Deploy to prod → merge PR to main
git push origin main
```

ArgoCD auto-detects the manifest change and syncs within ~3 minutes.

## Useful Commands

```bash
# Watch pods
kubectl get pods -n financial-ai -w
kubectl get pods -n financial-ai-dev -w

# Check ArgoCD apps
kubectl get applications -n argocd

# Port-forward ArgoCD UI
kubectl port-forward svc/argocd-server -n argocd 8080:443

# View backend logs
kubectl logs -l app=backend -n financial-ai -f

# View frontend logs
kubectl logs -l app=frontend -n financial-ai -f

# Manual ArgoCD sync
kubectl patch application financial-ai-prod -n argocd \
  --type merge -p '{"operation":{"sync":{}}}'
```
