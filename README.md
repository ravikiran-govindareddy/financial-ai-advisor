# FinancialAI — AI-Powered Personal Financial Advisor

> A production-grade, cloud-native financial advisor that ingests your bank statements, categorizes transactions, and delivers personalized AI-driven insights through a real-time streaming chat interface.

![Java](https://img.shields.io/badge/Java-21-orange?logo=openjdk)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.5-brightgreen?logo=springboot)
![Spring AI](https://img.shields.io/badge/Spring%20AI-1.1-brightgreen)
![Next.js](https://img.shields.io/badge/Next.js-14-black?logo=nextdotjs)
![TypeScript](https://img.shields.io/badge/TypeScript-5.6-blue?logo=typescript)
![MongoDB](https://img.shields.io/badge/MongoDB%20Atlas-Vector%20Search-green?logo=mongodb)
![Kubernetes](https://img.shields.io/badge/AKS-Kubernetes-326CE5?logo=kubernetes)
![License](https://img.shields.io/badge/license-MIT-blue)

---

## What It Does

Users sign in with Google, upload their bank statements (PDF or CSV), and get personalized financial advice powered by OpenAI GPT-4o — all streamed in real time. The system:

- **Parses** bank statements (HDFC PDF format + generic CSV)
- **Categorizes** every transaction across 38 spending categories using AI
- **Detects** anomalies, category spikes, and recurring subscriptions
- **Answers** financial questions grounded in the user's actual data via RAG
- **Streams** AI responses token-by-token in the browser

---

## Screenshots

| Login | Dashboard |
|:---:|:---:|
| ![Login](docs/screenshots/login.png) | ![Dashboard](docs/screenshots/dashboard.png) |

| Upload Statement | AI Chat |
|:---:|:---:|
| ![Upload](docs/screenshots/upload.png) | ![Chat](docs/screenshots/chat-demo.png) |

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        Browser                              │
│  Next.js 14 + Redux Toolkit + Styled Components             │
│  Google OAuth login → JWT stored in localStorage            │
│  SSE stream renders AI tokens progressively                 │
└────────────────────────┬────────────────────────────────────┘
                         │ HTTPS / SSE
┌────────────────────────▼────────────────────────────────────┐
│               Spring Boot 3.5 Backend  (:8080)              │
│                                                             │
│  ┌──────────────┐  ┌──────────────┐  ┌───────────────────┐ │
│  │  Auth Layer  │  │  Ingestion   │  │   AI / RAG Chat   │ │
│  │ Google OAuth │  │  Pipeline    │  │  GPT-4o + Flux    │ │
│  │  → JWT HS256 │  │ PDF/CSV parse│  │  SSE streaming    │ │
│  └──────────────┘  │ Categorize   │  └───────────────────┘ │
│                    │ Deduplicate  │                         │
│                    │ Analytics    │                         │
│                    └──────┬───────┘                         │
└───────────────────────────┼─────────────────────────────────┘
                            │
┌───────────────────────────▼─────────────────────────────────┐
│                    MongoDB Atlas                             │
│  transactions collection + financial_vectors (Vector Search) │
│  Top-K=3 semantic retrieval injects user context into GPT-4o │
└─────────────────────────────────────────────────────────────┘
```

**Cloud deployment:** Azure AKS · ArgoCD GitOps · GitHub Actions CI/CD · NGINX Ingress · cert-manager TLS · HPA autoscaling

---

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Java 21, Spring Boot 3.5, Spring AI 1.1 |
| AI / RAG | OpenAI GPT-4o, text-embedding-3-small |
| Vector Store | MongoDB Atlas Vector Search |
| Auth | Google OAuth 2.0 → JWT HS256 (jjwt 0.12) |
| PDF Parsing | Apache PDFBox 3.0 |
| CSV Parsing | Apache Commons CSV 1.10 |
| API Docs | SpringDoc OpenAPI / Swagger UI |
| Frontend | Next.js 14, React 18, TypeScript 5 |
| State | Redux Toolkit |
| Styling | Styled Components 6, Framer Motion |
| Streaming | Spring Reactor Flux → SSE → Fetch ReadableStream |
| Container | Docker multi-stage builds |
| Orchestration | Kubernetes (AKS), Kustomize overlays |
| GitOps | ArgoCD |
| CI/CD | GitHub Actions → Azure Container Registry |

---

## Local Development

### Prerequisites

- Java 21+
- Maven 3.9+
- Node.js 20+
- MongoDB Atlas account (free tier works)
- OpenAI API key
- Google Cloud OAuth 2.0 Client ID

---

### ⚠️ Required: MongoDB Atlas Vector Search Index

> **The RAG chat will not work without this step.** You must create a Vector Search index manually in MongoDB Atlas before starting the application.

1. Log in to [MongoDB Atlas](https://cloud.mongodb.com)
2. Navigate to your cluster → **Database** → select the `financial_ai` database
3. Go to the **Atlas Search** tab → click **Create Search Index**
4. Choose **Atlas Vector Search** → select **JSON Editor**
5. Set the index name to exactly: **`vector_index`**
6. Select the collection: **`financial_vectors`**
7. Paste the following JSON definition:

```json
{
  "fields": [
    {
      "numDimensions": 1536,
      "path": "embedding",
      "similarity": "cosine",
      "type": "vector"
    },
    {
      "path": "metadata.userId",
      "type": "filter"
    },
    {
      "path": "metadata.month",
      "type": "filter"
    }
  ]
}
```

8. Click **Create Search Index** and wait for the status to show **Active**

> The index uses `text-embedding-3-small` (1536 dimensions) with cosine similarity. The `userId` and `month` filters enable per-user scoped retrieval.

---

### 1 — Backend

```bash
cd financial-ai-backend

# Copy the example config and fill in your values
cp src/main/resources/application.properties.example \
   src/main/resources/application.properties

# Edit application.properties — set OPENAI_API_KEY, MONGODB_URI,
# GOOGLE_CLIENT_ID, JWT_SECRET (or export as env vars)

mvn spring-boot:run
# API available at http://localhost:8080/financialai
# Swagger UI  at http://localhost:8080/financialai/swagger-ui.html
```

### 2 — Frontend

```bash
cd financial-ai-frontend

npm install

# Copy the example env file and fill in your values
cp .env.local.example .env.local
# Set NEXT_PUBLIC_API_URL and NEXT_PUBLIC_GOOGLE_CLIENT_ID

npm run dev
# App available at http://localhost:3000
```

### Environment Variables

**Backend** (`application.properties` or env vars):

| Variable | Description |
|---|---|
| `OPENAI_API_KEY` | OpenAI secret key |
| `MONGODB_URI` | MongoDB Atlas connection string |
| `GOOGLE_CLIENT_ID` | Google OAuth 2.0 Client ID |
| `JWT_SECRET` | Base64-encoded secret (min 256 bits) |

> See `financial-ai-backend/src/main/resources/application.properties.example` for all options.

**Frontend** (`.env.local`):

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_API_URL` | Backend base URL, e.g. `http://localhost:8080/financialai` |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Google OAuth 2.0 Client ID |

> See `financial-ai-frontend/.env.local.example`.

---

## Key Features

### Statement Ingestion
- HDFC PDF bank statements parsed with Apache PDFBox using regex extraction
- Generic CSV uploads via Apache Commons CSV
- SHA-256 deduplication prevents duplicate transactions across re-uploads
- Async AI categorization via `ThreadPoolExecutor` across 38 spending categories

### Financial Analytics
- **Anomaly detection** — flags transactions exceeding 3× the user's category average
- **Category spike detection** — alerts when spending grows >40% month-over-month
- **Subscription detection** — identifies recurring charges appearing 3+ times

### RAG Chat
- Transactions embedded with `text-embedding-3-small` and stored in MongoDB Atlas Vector Search
- Top-K=3 semantic retrieval injects user context into GPT-4o prompts
- Keyword filter + `userId` injection prevents prompt injection and cross-user leakage
- Responses stream token-by-token via Spring Reactor `Flux<String>` → SSE

### Security
- Google OAuth 2.0 SSO — no password storage
- Stateless JWT HS256 sessions
- Axios interceptor auto-injects `Bearer` token on every frontend request

---

## Cloud Deployment

See [DEPLOYMENT.md](financial-ai-backend/DEPLOYMENT.md) for the full guide covering:
- One-time AKS + ACR + ArgoCD bootstrap (`azure/aks-setup.sh`)
- Kubernetes secrets setup
- GitHub Actions CI/CD configuration
- Dev and prod environment management

---

## Project Structure

```
financial-ai-advisor/
├── financial-ai-backend/        ← Spring Boot API
│   ├── src/
│   ├── k8s/                     ← Kubernetes manifests (Kustomize)
│   │   ├── base/                ← Shared resources
│   │   └── overlays/dev|prod/   ← Environment-specific overrides
│   ├── argocd/                  ← ArgoCD Application manifests
│   ├── azure/                   ← AKS bootstrap script
│   ├── .github/workflows/       ← CI/CD pipeline
│   └── DEPLOYMENT.md
├── financial-ai-frontend/       ← Next.js frontend
│   ├── src/
│   │   ├── app/                 ← Next.js App Router pages
│   │   ├── components/          ← React components
│   │   └── store/               ← Redux Toolkit slices
│   └── .github/workflows/       ← Frontend CI/CD pipeline
└── docs/                        ← Documentation and screenshots
    └── screenshots/             ← UI screenshots for README
```

---

## API Reference

Once running locally, the full interactive API docs are at:

```
http://localhost:8080/financialai/swagger-ui.html
```

Key endpoints:

| Method | Path | Description |
|---|---|---|
| `POST` | `/auth/google` | Exchange Google ID token for JWT |
| `POST` | `/statements/upload` | Upload PDF or CSV bank statement |
| `GET` | `/statements` | List uploaded statements |
| `GET` | `/chat/stream` | SSE stream — AI financial advice |
| `GET` | `/advisory/summary` | Spending summary and anomalies |
| `GET` | `/profile` | User profile |

---

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## Security

See [SECURITY.md](SECURITY.md) to report vulnerabilities responsibly.

## License

[MIT](LICENSE)
