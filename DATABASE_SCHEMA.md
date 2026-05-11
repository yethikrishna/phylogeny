# MYND Prompt Phylogeny - Database Schema

## PostgreSQL Schema Design

### Extension Setup
```sql
-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "vector"; -- For embedding storage
CREATE EXTENSION IF NOT EXISTS "timescaledb"; -- For time-series data
```

---

## Core Tables (12+ Models)

### 1. Organizations
```sql
CREATE TABLE organizations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    logo_url TEXT,
    billing_email VARCHAR(255),
    stripe_customer_id VARCHAR(255),
    stripe_subscription_id VARCHAR(255),
    subscription_plan VARCHAR(50) DEFAULT 'free',
    subscription_status VARCHAR(50) DEFAULT 'active',
    max_prompts INTEGER DEFAULT 100,
    max_users INTEGER DEFAULT 5,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    deleted_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_organizations_slug ON organizations(slug);
CREATE INDEX idx_organizations_stripe ON organizations(stripe_customer_id);
```

### 2. Users
```sql
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID REFERENCES organizations(id),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255),
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    avatar_url TEXT,
    role VARCHAR(50) DEFAULT 'member', -- owner, admin, member, viewer
    oauth_google_id VARCHAR(255),
    oauth_github_id VARCHAR(255),
    email_verified BOOLEAN DEFAULT false,
    last_login_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    deleted_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_organization ON users(organization_id);
CREATE INDEX idx_users_oauth_google ON users(oauth_google_id);
CREATE INDEX idx_users_oauth_github ON users(oauth_github_id);
```

### 3. Projects
```sql
CREATE TABLE projects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID REFERENCES organizations(id) NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    created_by UUID REFERENCES users(id),
    is_public BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    deleted_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_projects_organization ON projects(organization_id);
CREATE INDEX idx_projects_public ON projects(is_public);
```

### 4. Prompts
```sql
CREATE TABLE prompts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID REFERENCES projects(id) NOT NULL,
    parent_id UUID REFERENCES prompts(id),
    version INTEGER DEFAULT 1,
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    description TEXT,
    dna_fingerprint VARCHAR(64) NOT NULL, -- SHA256 of embedding
    embedding vector(1536), -- OpenAI text-embedding-ada-002
    temperature DECIMAL(3,2) DEFAULT 1.0,
    max_tokens INTEGER DEFAULT 2048,
    model VARCHAR(100) DEFAULT 'gpt-4',
    created_by UUID REFERENCES users(id),
    is_archived BOOLEAN DEFAULT false,
    is_fossil BOOLEAN DEFAULT false, -- Historical record marker
    fossilized_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_prompts_project ON prompts(project_id);
CREATE INDEX idx_prompts_parent ON prompts(parent_id);
CREATE INDEX idx_prompts_dna ON prompts(dna_fingerprint);
CREATE INDEX idx_prompts_embedding ON prompts USING hnsw (embedding vector_cosine_ops);
CREATE INDEX idx_prompts_fossil ON prompts(is_fossil);
```

### 5. Phylogeny_Nodes
```sql
CREATE TABLE phylogeny_nodes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID REFERENCES projects(id) NOT NULL,
    prompt_id UUID REFERENCES prompts(id) NOT NULL,
    tree_id UUID REFERENCES phylogeny_trees(id),
    parent_node_id UUID REFERENCES phylogeny_nodes(id),
    depth INTEGER NOT NULL,
    branch_length DECIMAL(10,6) NOT NULL, -- Evolutionary distance
    fitness_score DECIMAL(5,4),
    mutation_count INTEGER DEFAULT 0,
    node_metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_phylogeny_nodes_tree ON phylogeny_nodes(tree_id);
CREATE INDEX idx_phylogeny_nodes_prompt ON phylogeny_nodes(prompt_id);
CREATE INDEX idx_phylogeny_nodes_parent ON phylogeny_nodes(parent_node_id);
CREATE INDEX idx_phylogeny_nodes_fitness ON phylogeny_nodes(fitness_score);
```

### 6. Phylogeny_Trees
```sql
CREATE TABLE phylogeny_trees (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID REFERENCES projects(id) NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    algorithm VARCHAR(50) DEFAULT 'upgma', -- upgma, neighbor_joining, maximum_parsimony
    root_node_id UUID REFERENCES phylogeny_nodes(id),
    node_count INTEGER DEFAULT 0,
    last_recalculated_at TIMESTAMP WITH TIME ZONE,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_phylogeny_trees_project ON phylogeny_trees(project_id);
```

### 7. Mutations
```sql
CREATE TABLE mutations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    prompt_id UUID REFERENCES prompts(id) NOT NULL,
    parent_prompt_id UUID REFERENCES prompts(id) NOT NULL,
    mutation_type VARCHAR(50) NOT NULL, -- insertion, deletion, substitution, recombination
    position_start INTEGER,
    position_end INTEGER,
    original_text TEXT,
    mutated_text TEXT,
    semantic_distance DECIMAL(5,4), -- Cosine distance between embeddings
    edit_distance INTEGER, -- Levenshtein distance
    detected_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_mutations_prompt ON mutations(prompt_id);
CREATE INDEX idx_mutations_parent ON mutations(parent_prompt_id);
CREATE INDEX idx_mutations_type ON mutations(mutation_type);
CREATE INDEX idx_mutations_semantic ON mutations(semantic_distance);
```

### 8. Fitness_Metrics
```sql
CREATE TABLE fitness_metrics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    prompt_id UUID REFERENCES prompts(id) NOT NULL,
    metric_name VARCHAR(100) NOT NULL, -- accuracy, relevance, coherence, creativity, speed
    score DECIMAL(5,4) NOT NULL,
    test_case_id UUID REFERENCES test_cases(id),
    test_run_id UUID REFERENCES test_runs(id),
    model_used VARCHAR(100),
    latency_ms INTEGER,
    token_count INTEGER,
    recorded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_fitness_metrics_prompt ON fitness_metrics(prompt_id);
CREATE INDEX idx_fitness_metrics_name ON fitness_metrics(metric_name);
CREATE INDEX idx_fitness_metrics_recorded ON fitness_metrics(recorded_at);
```

### 9. Hybrids
```sql
CREATE TABLE hybrids (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID REFERENCES projects(id) NOT NULL,
    parent_a_id UUID REFERENCES prompts(id) NOT NULL,
    parent_b_id UUID REFERENCES prompts(id) NOT NULL,
    offspring_prompt_id UUID REFERENCES prompts(id),
    hybridization_method VARCHAR(50) NOT NULL, -- average, crossover, weighted, semantic_blend
    crossover_points INTEGER[],
    weights DECIMAL(3,2)[],
    fitness_improvement DECIMAL(5,4),
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_hybrids_project ON hybrids(project_id);
CREATE INDEX idx_hybrids_parent_a ON hybrids(parent_a_id);
CREATE INDEX idx_hybrids_parent_b ON hybrids(parent_b_id);
```

### 10. Test_Cases
```sql
CREATE TABLE test_cases (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID REFERENCES projects(id) NOT NULL,
    name VARCHAR(255) NOT NULL,
    input_variables JSONB NOT NULL,
    expected_output TEXT,
    evaluation_criteria JSONB,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_test_cases_project ON test_cases(project_id);
```

### 11. Test_Runs
```sql
CREATE TABLE test_runs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID REFERENCES projects(id) NOT NULL,
    name VARCHAR(255),
    prompt_ids UUID[] NOT NULL,
    test_case_ids UUID[] NOT NULL,
    status VARCHAR(50) DEFAULT 'pending', -- pending, running, completed, failed
    started_at TIMESTAMP WITH TIME ZONE,
    completed_at TIMESTAMP WITH TIME ZONE,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_test_runs_project ON test_runs(project_id);
CREATE INDEX idx_test_runs_status ON test_runs(status);
```

### 12. API_Keys
```sql
CREATE TABLE api_keys (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID REFERENCES organizations(id) NOT NULL,
    name VARCHAR(255) NOT NULL,
    key_hash VARCHAR(255) UNIQUE NOT NULL,
    key_prefix VARCHAR(20) NOT NULL,
    permissions JSONB DEFAULT '["read"]',
    last_used_at TIMESTAMP WITH TIME ZONE,
    expires_at TIMESTAMP WITH TIME ZONE,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    revoked_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_api_keys_organization ON api_keys(organization_id);
CREATE INDEX idx_api_keys_hash ON api_keys(key_hash);
```

---

## TimescaleDB HyperTables (Time-Series Data)

### Fitness_History (Hypertable)
```sql
CREATE TABLE fitness_history (
    time TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    prompt_id UUID REFERENCES prompts(id) NOT NULL,
    avg_fitness DECIMAL(5,4) NOT NULL,
    sample_count INTEGER NOT NULL,
    metric_breakdown JSONB
);

SELECT create_hypertable('fitness_history', 'time');
CREATE INDEX idx_fitness_history_prompt_time ON fitness_history(prompt_id, time DESC);
```

### Evolution_Events (Hypertable)
```sql
CREATE TABLE evolution_events (
    time TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    project_id UUID REFERENCES projects(id) NOT NULL,
    event_type VARCHAR(50) NOT NULL, -- mutation, speciation, extinction, convergence
    prompt_ids UUID[],
    event_data JSONB
);

SELECT create_hypertable('evolution_events', 'time');
CREATE INDEX idx_evolution_events_project_time ON evolution_events(project_id, time DESC);
```

---

## Redis Cache Structure

```
# Session Storage
sessions:{session_id} → JWT payload + user data (TTL: 24h)

# Prompt Embeddings Cache
embeddings:{prompt_id} → vector embedding (TTL: 7d)
embeddings:dna:{dna_hash} → prompt_id lookup (TTL: 30d)

# Phylogeny Tree Cache
trees:{tree_id}:nodes → serialized node data (TTL: 1h)
trees:{tree_id}:layout → D3 layout coordinates (TTL: 1h)

# Rate Limiting
rate_limit:{user_id}:{endpoint} → counter (TTL: 1m)
rate_limit:{ip}:global → counter (TTL: 1m)

# Real-time Features
realtime:{project_id}:connections → active WebSocket connections
realtime:{project_id}:events → event stream
```

---

## Schema Relationships Diagram

```
organizations
├── users (1:N)
├── projects (1:N)
│   ├── prompts (1:N)
│   │   ├── phylogeny_nodes (1:1)
│   │   ├── mutations (parent → child)
│   │   ├── fitness_metrics (1:N)
│   │   └── hybrids (parent_a, parent_b)
│   ├── phylogeny_trees (1:N)
│   │   └── phylogeny_nodes (1:N)
│   ├── test_cases (1:N)
│   └── test_runs (1:N)
└── api_keys (1:N)
```
