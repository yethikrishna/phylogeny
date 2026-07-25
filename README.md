<div align="center">

<h1>🧬 MYND Prompt Phylogeny</h1>

<p><strong>Evolutionary Intelligence for Prompt Engineering</strong></p>

<p>
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white) ![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white) ![License](https://img.shields.io/badge/license-MIT-blue?style=flat-square) ![MYND](https://img.shields.io/badge/MYND-Ecosystem-6366f1?style=flat-square) ![PRs](https://img.shields.io/badge/PRs-welcome-brightgreen?style=flat-square)
</p>

<p><em>MYND Prompt Phylogeny — Track the evolutionary lineage of AI prompts across generations</em></p>

</div>

---

> **Part of the [MYND AI Ecosystem](https://github.com/yethikrishna/mynd-platform)** — A 7-layer architecture for next-generation AI agent systems.
>
> [![MYND Ecosystem](https://img.shields.io/badge/MYND-Ecosystem-6366f1?style=for-the-badge)](https://github.com/yethikrishna/mynd-platform)

---

## Overview

**phylogeny** is the core evolutionary engine repository for MYND Prompt Phylogeny — a system that applies biological phylogenetics to AI prompt engineering. This repository contains the primary backend services, Kubernetes deployment configurations, and database schemas that power prompt lineage tracking, mutation, selection, and fitness evaluation across generations.

Whereas the `mynd-prompt-phylogeny` repository focuses on the full-stack monorepo with frontend tooling, this repo houses the hardened API server, production database schema, and Kubernetes infrastructure for deploying prompt phylogeny at scale.

## Features

- 🌳 **Phylogenetic Engine** — Core algorithms for building and traversing prompt evolutionary trees
- 🧬 **Mutation Operators** — Crossover, point mutation, insertion, deletion, and prompt recombination
- 📊 **Fitness Evaluation Pipeline** — Multi-objective fitness scoring with configurable metrics
- 🗄️ **Production Database Schema** — Prisma schema optimized for lineage queries with PostgreSQL
- ☸️ **Kubernetes Deployment** — K8s manifests for scalable, production-grade deployments
- 🔐 **Enterprise Auth** — JWT authentication with bcrypt password hashing and rate limiting
- 📖 **Auto-Generated API Docs** — Swagger/OpenAPI documentation via @fastify/swagger-ui
- 🔌 **Plugin Architecture** — Fastify plugin system for extensible route registration
- 🐳 **Docker Compose Stack** — One-command local development with all services
- 🧠 **Vector Search** — ChromaDB integration for semantic prompt retrieval and lineage queries

## MYND 7-Layer Architecture

This repository powers **Layer 3 — Cognitive Infrastructure** of the MYND ecosystem:

```
Layer 7: Application    → mynd-platform
Layer 6: Skills         → mynd-skill-forge
Layer 5: Decisions      → mynd-decision-paleontology
Layer 4: Knowledge      → mynd-knowledge-paleontology
Layer 3: Cognition  ██→ THIS REPO: Prompt Phylogeny Engine
Layer 2: Models         → mynd-model-holography, mynd-model-arena
Layer 1: Synchronization→ mynd-synchron
Layer 0: Foundation     → mynd-agent-replay
```

**Role:** This is the hardened production engine that powers prompt evolution. It provides the APIs consumed by the full-stack client and other MYND layers.

## Tech Stack

| Component | Technology |
|-----------|-----------|
| **Backend** | Node.js, Fastify, TypeScript, Prisma ORM |
| **Frontend** | Svelte, TypeScript, D3.js, Lucide Svelte |
| **Database** | PostgreSQL, ChromaDB (vector store) |
| **Auth** | JWT, bcryptjs, @fastify/jwt |
| **API Docs** | Swagger / OpenAPI 3.0 |
| **Infra** | Kubernetes (k8s/), Docker Compose |
| **Security** | @fastify/helmet, @fastify/cors, @fastify/rate-limit |

## Quick Start

### Prerequisites

- Node.js 18+
- Docker & Docker Compose
- kubectl (for K8s deployment)
- PostgreSQL 15+

### Local Development

```bash
# Clone
git clone https://github.com/yethikrishna/phylogeny.git
cd phylogeny

# Environment setup
cp .env.example .env
# Configure DATABASE_URL, JWT_SECRET, REDIS_URL, CHROMADB_URL

# Start services
docker-compose up -d

# Install backend dependencies
cd backend && npm install && npx prisma migrate dev && cd ..

# Install frontend dependencies
cd frontend && npm install && cd ..

# Start dev servers
npm run dev
```

### Kubernetes Deployment

```bash
cd k8s
kubectl apply -f namespace.yml
kubectl apply -f deployment.yml
kubectl apply -f service.yml
```

See [DATABASE_SCHEMA.md](DATABASE_SCHEMA.md) for schema details.

## Project Structure

```
phylogeny/
├── backend/            # Fastify API server (phylogeny engine)
│   ├── src/
│   │   ├── routes/     # API routes (prompts, evolution, fitness, lineages)
│   │   ├── services/   # Core phylogeny algorithms
│   │   └── lib/        # Prisma, Redis, ChromaDB clients
│   └── prisma/         # Schema & migrations
├── frontend/           # Svelte visualization client
│   └── src/
├── k8s/                # Kubernetes deployment manifests
│   ├── deployment.yml
│   ├── service.yml
│   └── ingress.yml
├── skills/             # Symlinked MYND skill definitions
├── docker-compose.yml  # Local dev stack
├── API.md              # REST API reference
└── DATABASE_SCHEMA.md  # Database schema documentation
```

## Related MYND Projects

This project is part of the larger **MYND AI Ecosystem**. Explore related projects:

| Project | Description |
|---------|-------------|
| [mynd-platform](https://github.com/yethikrishna/mynd-platform) | The core MYND AI orchestration platform |
| [mynd-plan](https://github.com/yethikrishna/mynd-plan) | Hierarchical planning and task decomposition |
| [mynd-agent-replay](https://github.com/yethikrishna/mynd-agent-replay) | Agent execution replay and debugging |
| [mynd-model-arena](https://github.com/yethikrishna/mynd-model-arena) | Model comparison and benchmarking arena |
| [mynd-synchron](https://github.com/yethikrishna/mynd-synchron) | Real-time multi-agent synchronization |
| [mynd-skill-forge](https://github.com/yethikrishna/mynd-skill-forge) | AI skill creation and management platform |
| [mynd-decision-paleontology](https://github.com/yethikrishna/mynd-decision-paleontology) | Decision forensics for AI agents |
| [mynd-knowledge-paleontology](https://github.com/yethikrishna/mynd-knowledge-paleontology) | Knowledge lineage and origin tracking |

## Contributing

1. Fork and clone the repository
2. Create a feature branch
3. Add tests for new functionality
4. Ensure all existing tests pass
5. Submit a pull request with a clear description

## License

MIT License — see [LICENSE](LICENSE) for details.

---

<!-- SEO Keywords -->
<!--
prompt phylogeny engine, prompt evolution API, evolutionary prompt engineering, 
phylogenetic tree API, AI prompt lineage, Kubernetes AI deployment, Fastify Prisma API, 
prompt mutation service, fitness evaluation pipeline, AI prompt optimization backend, 
MYND ecosystem Layer 3, PostgreSQL Prisma prompt storage, ChromaDB semantic search, 
Svelte D3 visualization, K8s AI infrastructure, prompt A/B testing engine, 
LLM prompt versioning, evolutionary algorithms NLP, prompt fitness scoring
-->
