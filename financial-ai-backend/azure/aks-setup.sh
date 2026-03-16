#!/usr/bin/env bash
# =============================================================================
# FinancialAI — AKS + ACR + ArgoCD Bootstrap Script
#
# Compatible with Azure Cloud Shell (no local Docker required)
# Uses ACR Tasks (az acr build) to build images directly in Azure.
#
# Prerequisites — all pre-installed in Azure Cloud Shell:
#   - Azure CLI (az)   — already logged in via Cloud Shell
#   - kubectl          — pre-installed
#   - helm             — pre-installed
#   - git              — pre-installed
#
# Usage:
#   chmod +x azure/aks-setup.sh
#   ./azure/aks-setup.sh
# =============================================================================
set -euo pipefail

# ─── Configuration — fill in these values before running ──────────────────────
LETSENCRYPT_EMAIL="your-email@example.com"
GITHUB_REPO="https://github.com/<YOUR-GITHUB-USERNAME>/financial-ai-advisor.git"
GITHUB_TOKEN="${GITHUB_TOKEN:-}"          # ← Set via environment variable or paste here
                         #   (needs 'repo' scope — github.com → Settings → Developer Settings → Tokens)

# ─── These can stay as-is ─────────────────────────────────────────────────────
RESOURCE_GROUP="financial-ai-rg"
LOCATION="eastus"                          # ← Change to your preferred Azure region
ACR_NAME="<YOUR-ACR-NAME>"                 # must be globally unique, lowercase
AKS_CLUSTER="financial-ai-aks"
AKS_NODE_COUNT=2
AKS_NODE_SIZE="Standard_D2s_v3"
GITHUB_USER="<YOUR-GITHUB-USERNAME>"
# ─────────────────────────────────────────────────────────────────────────────

# Guard: GitHub token must be set
if [ -z "$GITHUB_TOKEN" ]; then
  echo ""
  echo "ERROR: GITHUB_TOKEN is empty."
  echo "  1. Go to: https://github.com/settings/tokens/new"
  echo "  2. Give it a name (e.g. 'aks-setup'), set expiry, tick 'repo' scope"
  echo "  3. Export it: export GITHUB_TOKEN=<your-token>"
  echo ""
  exit 1
fi

echo ""
echo "╔══════════════════════════════════════════════════════════╗"
echo "║           FinancialAI — AKS Bootstrap                   ║"
echo "╚══════════════════════════════════════════════════════════╝"
echo ""

# ── 0. Git Identity (required in Cloud Shell for commits) ─────────────────────
git config --global user.email "$LETSENCRYPT_EMAIL"
git config --global user.name "github-actions"
# Embed token in remote URL so git push works without interactive prompt
git remote set-url origin \
  "https://${GITHUB_TOKEN}@github.com/${GITHUB_USER}/financial-ai-advisor.git"

# ── 1. Resource Group ─────────────────────────────────────────────────────────
echo "▶ [1/8] Creating resource group: $RESOURCE_GROUP in $LOCATION"
az group create --name "$RESOURCE_GROUP" --location "$LOCATION" -o none

# ── 2. Azure Container Registry ───────────────────────────────────────────────
echo "▶ [2/8] Creating Azure Container Registry: $ACR_NAME"
az acr create \
  --resource-group "$RESOURCE_GROUP" \
  --name "$ACR_NAME" \
  --sku Basic \
  --admin-enabled true \
  -o none

# ── 3. AKS Cluster ────────────────────────────────────────────────────────────
echo "▶ [3/8] Creating AKS cluster: $AKS_CLUSTER  (this takes ~5 minutes...)"
az aks create \
  --resource-group "$RESOURCE_GROUP" \
  --name "$AKS_CLUSTER" \
  --node-count "$AKS_NODE_COUNT" \
  --node-vm-size "$AKS_NODE_SIZE" \
  --attach-acr "$ACR_NAME" \
  --generate-ssh-keys \
  --network-plugin azure \
  -o none

echo "▶ Fetching AKS credentials"
az aks get-credentials \
  --resource-group "$RESOURCE_GROUP" \
  --name "$AKS_CLUSTER" \
  --overwrite-existing

# ── 4. NGINX Ingress + Discover Public IP ─────────────────────────────────────
echo "▶ [4/8] Installing NGINX Ingress Controller"
helm repo add ingress-nginx https://kubernetes.github.io/ingress-nginx
helm repo update
helm upgrade --install ingress-nginx ingress-nginx/ingress-nginx \
  --namespace ingress-nginx --create-namespace \
  --set controller.service.type=LoadBalancer \
  --set controller.replicaCount=2 \
  --wait

echo "▶ Waiting for external IP to be assigned..."
for i in $(seq 1 20); do
  EXTERNAL_IP=$(kubectl get svc ingress-nginx-controller \
    -n ingress-nginx \
    -o jsonpath='{.status.loadBalancer.ingress[0].ip}' 2>/dev/null || true)
  if [ -n "$EXTERNAL_IP" ]; then break; fi
  echo "  ... still waiting ($i/20)"
  sleep 15
done

if [ -z "$EXTERNAL_IP" ]; then
  echo "ERROR: Could not get external IP after 5 minutes. Check Azure portal."
  exit 1
fi

# ── 5. Compute nip.io Domain and Update All Files ─────────────────────────────
YOUR_DOMAIN="${EXTERNAL_IP}.nip.io"

echo ""
echo "  ✔ External IP   : $EXTERNAL_IP"
echo "  ✔ nip.io domain : $YOUR_DOMAIN"
echo ""
echo "  Your app URLs:"
echo "    DEV  backend  → http://dev-api.${YOUR_DOMAIN}/financialai/swagger-ui.html"
echo "    DEV  frontend → http://dev-app.${YOUR_DOMAIN}"
echo "    PROD backend  → https://api.${YOUR_DOMAIN}/financialai/swagger-ui.html"
echo "    PROD frontend → https://app.${YOUR_DOMAIN}"
echo ""

echo "▶ [5/8] Replacing <YOUR-CLUSTER-IP> in k8s/ and argocd/ files..."
find k8s/ argocd/ -type f \( -name "*.yaml" -o -name "*.yml" \) | \
  xargs sed -i "s|<YOUR-CLUSTER-IP>|${EXTERNAL_IP}|g"

find argocd/ -type f \( -name "*.yaml" -o -name "*.yml" \) | \
  xargs sed -i "s|<YOUR-GITHUB-USERNAME>|${GITHUB_USER}|g"

find k8s/ -type f \( -name "*.yaml" -o -name "*.yml" \) | \
  xargs sed -i "s|<YOUR-ACR-NAME>|${ACR_NAME}|g"

echo "▶ Committing and pushing updated domain config to GitHub..."
git add k8s/ argocd/
git commit -m "config: set nip.io domain to ${YOUR_DOMAIN}" \
  || echo "  (nothing to commit — already up to date)"
git push origin HEAD

# ── 6. cert-manager (Let's Encrypt TLS) ───────────────────────────────────────
echo "▶ [6/8] Installing cert-manager"
helm repo add jetstack https://charts.jetstack.io
helm repo update
helm upgrade --install cert-manager jetstack/cert-manager \
  --namespace cert-manager --create-namespace \
  --set installCRDs=true \
  --wait

kubectl apply -f - <<EOF
apiVersion: cert-manager.io/v1
kind: ClusterIssuer
metadata:
  name: letsencrypt-prod
spec:
  acme:
    server: https://acme-v02.api.letsencrypt.org/directory
    email: ${LETSENCRYPT_EMAIL}
    privateKeySecretRef:
      name: letsencrypt-prod
    solvers:
      - http01:
          ingress:
            class: nginx
EOF

# ── 7. ArgoCD ─────────────────────────────────────────────────────────────────
echo "▶ [7/8] Installing ArgoCD"
kubectl create namespace argocd --dry-run=client -o yaml | kubectl apply -f -
kubectl apply -n argocd \
  -f https://raw.githubusercontent.com/argoproj/argo-cd/stable/manifests/install.yaml

echo "▶ Waiting for ArgoCD to be ready..."
kubectl wait --for=condition=available deployment/argocd-server \
  -n argocd --timeout=180s

ARGOCD_PASSWORD=$(kubectl get secret argocd-initial-admin-secret \
  -n argocd -o jsonpath='{.data.password}' | base64 -d)

echo ""
echo "  ✔ ArgoCD is ready!"
echo "  ✔ ArgoCD initial admin password retrieved (see below)"
echo ""

kubectl apply -f argocd/dev-app.yaml
kubectl apply -f argocd/prod-app.yaml

# ── 8. Build & Push Images via ACR Tasks (no Docker needed) ───────────────────
echo "▶ [8/8] Building images with ACR Tasks (runs in Azure — no Docker needed)..."

echo "▶ Building backend image (latest + dev tags)..."
az acr build \
  --registry "$ACR_NAME" \
  --image "financial-ai-backend:latest" \
  --file Dockerfile \
  .

az acr build \
  --registry "$ACR_NAME" \
  --image "financial-ai-backend:dev" \
  --file Dockerfile \
  .

echo "▶ Building frontend image (prod)..."
az acr build \
  --registry "$ACR_NAME" \
  --image "financial-ai-frontend:latest" \
  --build-arg "NEXT_PUBLIC_API_URL=https://api.${YOUR_DOMAIN}/financialai" \
  --file ../financial-ai-frontend/Dockerfile \
  ../financial-ai-frontend

echo "▶ Building frontend image (dev)..."
az acr build \
  --registry "$ACR_NAME" \
  --image "financial-ai-frontend:dev" \
  --build-arg "NEXT_PUBLIC_API_URL=http://dev-api.${YOUR_DOMAIN}/financialai" \
  --file ../financial-ai-frontend/Dockerfile \
  ../financial-ai-frontend

# ── Done ──────────────────────────────────────────────────────────────────────
echo ""
echo "╔══════════════════════════════════════════════════════════╗"
echo "║                   Bootstrap Complete!                   ║"
echo "╚══════════════════════════════════════════════════════════╝"
echo ""
echo "  nip.io domain : $YOUR_DOMAIN"
echo ""
echo "  URLs:"
echo "    DEV  backend  → http://dev-api.${YOUR_DOMAIN}/financialai/swagger-ui.html"
echo "    DEV  frontend → http://dev-app.${YOUR_DOMAIN}"
echo "    PROD backend  → https://api.${YOUR_DOMAIN}/financialai/swagger-ui.html"
echo "    PROD frontend → https://app.${YOUR_DOMAIN}"
echo ""
echo "  ArgoCD UI:"
echo "    kubectl port-forward svc/argocd-server -n argocd 8080:443"
echo "    https://localhost:8080  (user: admin  |  password: $ARGOCD_PASSWORD)"
echo ""
echo "  ── NEXT STEP ──────────────────────────────────────────"
echo "  Apply your secrets (fill in secret.yaml values first):"
echo "    kubectl apply -f k8s/base/backend/secret.yaml -n financial-ai"
echo "    kubectl apply -f k8s/base/backend/secret.yaml -n financial-ai-dev"
echo ""
