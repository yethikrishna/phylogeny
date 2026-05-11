<div align="center">
  <img src="https://raw.githubusercontent.com/PKief/vscode-material-icon-theme/main/icons/dna.svg" width="80" height="80" alt="DNA Icon">
  
  # MYND Prompt Phylogeny

  **Evolutionary Intelligence for Prompt Engineering**

  [![CI/CD](https://github.com/mynd-ai/phylogeny/actions/workflows/ci-cd.yml/badge.svg)](https://github.com/mynd-ai/phylogeny/actions)
  [![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
  [![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](http://makeapullrequest.com)

  ---

  **Track, analyze, and evolve your prompts with phylogenetic intelligence**

  🧬 [Features](#features) • 🚀 [Quick Start](#quick-start) • 📚 [Documentation](#documentation) • 🤝 [Contributing](#contributing)
</div>

---

## 🌟 Overview

MYND Prompt Phylogeny applies evolutionary biology principles to prompt engineering. Just as biologists trace the evolutionary history of species, MYND helps you track the lineage, mutations, and fitness of your AI prompts across their lifecycle.

### The Phylogeny Approach

| Biological Concept | Prompt Engineering Equivalent |
|-------------------|-------------------------------|
| **DNA** | Semantic embedding fingerprint |
| **Mutation** | Prompt text modifications |
| **Fitness** | Task performance metrics |
| **Phylogenetic Tree** | Prompt evolutionary relationships |
| **Hybridization** | Cross-breeding high-performing prompts |
| **Convergent Evolution** | Independent prompts reaching similar solutions |

---

## ✨ Features

### 🧬 Core Phylogeny Engine
- **DNA Fingerprinting**: Semantic embedding-based unique identification for every prompt
- **Mutation Detection**: Automatic detection and classification of prompt changes
- **Fitness Scoring**: Multi-dimensional performance evaluation (accuracy, relevance, coherence, creativity, speed)
- **Phylogenetic Tree Construction**: UPGMA & Neighbor-Joining algorithms for evolutionary trees
- **Hybridization Engine**: Semantic blending of prompts to create superior offspring
- **Convergent Evolution Detection**: Identify prompts that independently arrived at similar solutions

### 🎯 Interactive Visualization
- **D3.js Phylogeny Tree Viewer**: Zoom, pan, and explore prompt evolutionary relationships
- **Fitness Color Coding**: Visualize performance across the evolutionary tree
- **Time-lapse Animation**: Watch your prompts evolve over time
- **Semantic Diff Viewer**: Compare prompt versions side-by-side

### 🏗️ Enterprise Architecture
- **Fastify + TypeScript Backend**: High-performance, type-safe API server
- **SvelteKit 2.x Frontend**: Modern, reactive user interface
- **PostgreSQL + pgvector**: Relational database with vector similarity search
- **Redis Caching**: Lightning-fast response times
- **TimescaleDB**: Time-series fitness history tracking
- **Docker + Kubernetes**: Production-grade container orchestration
- **GitHub Actions CI/CD**: Automated testing, security scanning, and deployment

### 🔐 Enterprise Features
- **JWT + OAuth Authentication**: Secure login with Google, GitHub, or email
- **RBAC Authorization**: Granular permission control
- **Stripe Billing**: Usage-based subscription management
- **Rate Limiting**: API protection and abuse prevention
- **Audit Logging**: Complete activity tracking

---

## 🚀 Quick Start

### Prerequisites
- Docker & Docker Compose
- Node.js 20+
- OpenAI API Key (for embeddings)

### One-Command Setup

```bash
# Clone the repository
git clone https://github.com/mynd-ai/phylogeny.git
cd phylogeny

# Configure environment
cp .env.example .env
# Edit .env with your OPENAI_API_KEY

# Start the entire stack
docker-compose up -d
```

### Access the Platform
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:8080
- **API Documentation**: http://localhost:8080/docs

### Local Development Setup

```bash
# Backend
cd backend
npm install
npm run prisma:generate
npm run dev

# Frontend (new terminal)
cd frontend
npm install
npm run dev
```

---

## 📚 Documentation

### Core Documentation
- **[ARCHITECTURE.md](./ARCHITECTURE.md)**: 7-layer system architecture design
- **[DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md)**: Complete database schema with 12+ models
- **[API.md](./API.md)**: 33+ REST API endpoints documentation
- **[USER_GUIDE.md](./USER_GUIDE.md)**: User manual and best practices
- **[DEVELOPER_GUIDE.md](./DEVELOPER_GUIDE.md)**: Developer setup and contribution guide
- **[DEPLOYMENT.md](./DEPLOYMENT.md)**: Production deployment instructions

### Key Concepts

#### Prompt DNA Fingerprinting
Every prompt is assigned a unique DNA fingerprint based on its semantic embedding. This allows:
- Precise duplicate detection
- Lineage tracking across versions
- Semantic similarity search

#### Fitness Assessment
Prompts are evaluated across 5 dimensions:
| Metric | Weight | Description |
|--------|--------|-------------|
| Accuracy | 35% | Correctness of outputs |
| Relevance | 25% | Alignment with intent |
| Coherence | 20% | Logical consistency |
| Creativity | 10% | Novelty of approach |
| Speed | 10% | Response time efficiency |

---

## 🏛️ System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│  Layer 7: Infrastructure & Monitoring                          │
│  Prometheus + Grafana + ELK + Jaeger                            │
├─────────────────────────────────────────────────────────────────┤
│  Layer 6: Persistence                                           │
│  PostgreSQL + pgvector • Redis • TimescaleDB                    │
├─────────────────────────────────────────────────────────────────┤
│  Layer 5: Data Access                                           │
│  Prisma ORM • Repository Pattern • CQRS                         │
├─────────────────────────────────────────────────────────────────┤
│  Layer 4: Phylogeny Engine                                      │
│  Tree Construction • DNA Fingerprinting • Fitness • Hybrid      │
├─────────────────────────────────────────────────────────────────┤
│  Layer 3: Service Layer                                         │
│  User • Prompt • Phylogeny • Hybrid • Analytics • Billing       │
├─────────────────────────────────────────────────────────────────┤
│  Layer 2: API Gateway                                           │
│  Fastify • JWT • Rate Limiting • CORS • Helmet                  │
├─────────────────────────────────────────────────────────────────┤
│  Layer 1: Client Access                                         │
│  SvelteKit SPA • CDN • PWA • D3.js Visualization               │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🛠️ Technology Stack

### Backend
- **Runtime**: Node.js 20.x
- **Framework**: Fastify 4.x
- **Language**: TypeScript 5.x
- **ORM**: Prisma 5.x
- **Auth**: JWT + OAuth2
- **Validation**: Zod

### Frontend
- **Framework**: SvelteKit 2.x
- **Styling**: Tailwind CSS 3.x
- **Visualization**: D3.js 7.x
- **Icons**: Lucide Svelte

### Data Layer
- **Primary Database**: PostgreSQL 16 + pgvector
- **Caching**: Redis 7.x
- **Time-Series**: TimescaleDB
- **Vector Search**: Built-in pgvector HNSW indexes

### DevOps
- **Containerization**: Docker + BuildKit
- **Orchestration**: Kubernetes
- **CI/CD**: GitHub Actions
- **Security**: Trivy + npm audit

---

## 📊 Project Stats

- **50+** Source files
- **33+** REST API endpoints
- **12+** Database models
- **7-Layer** System architecture
- **100%** TypeScript coverage

---

## 🤝 Contributing

We welcome contributions! Please see our [Developer Guide](./DEVELOPER_GUIDE.md) for details.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

<div align="center">
  <strong>Built with 🧬 by the MYND Team</strong>
  
  **Evolution is the only constant.**
</div>
