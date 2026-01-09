# POC: AI Framework Remote Agents

Integração do Factor Code (OpenCode fork) com AI Framework via prefetch de prompts remotos.

## Arquitetura

```
Factor Code                       API Local (3456)              AI Framework
────────────────────────────────────────────────────────────────────────────

  Agents com prefetch             Serve markdowns               src/core/roles/
  ┌─────────────────────┐         ┌─────────────────┐          ┌──────────────┐
  │ swe                 │ ──────► │ /swe/workflow   │ ◄─────── │ swe/         │
  │ swe-planner         │ ──────► │ /swe/subagent   │          │  subagents/  │
  │ swe-coder-be        │         │ /swe/template   │          │  commands/   │
  │ swe-coder-fe        │         │ /command        │          │  templates/  │
  │ ...                 │         └─────────────────┘          └──────────────┘
  └─────────────────────┘

  Commands
  ┌─────────────────────┐
  │ /implement          │
  │ /fix                │
  │ /pr                 │
  └─────────────────────┘
```

## Estrutura da API

### Endpoints

| Endpoint | Descrição |
|----------|-----------|
| `GET /` | Lista todos os recursos disponíveis |
| `GET /health` | Health check |
| `GET /command?name=X` | Busca um command |
| `GET /swe/subagent?name=X` | Busca um subagent SWE |
| `GET /swe/template?name=X` | Busca um template SWE |
| `GET /swe/workflow?name=X` | Busca um workflow SWE |

### Commands Disponíveis (12)

- `initiative-start`, `create-us`, `create-warmup-tech`
- `create-tech-spec`, `create-product-spec`
- `qa-test`, `refinement`
- `tech-debt-scan`, `tech-debt-fix`
- `swe-implement`, `swe-fix`, `swe-pr`

### SWE Subagents (14)

- `bug-analyzer`, `code-quality-gate`, `code-review`
- `coder-be`, `coder-fe`, `debug-fe`
- `doc-sync`, `environment-validator`
- `plan-review`, `planner`, `pr-generator`
- `qa-integration`, `uiux`, `us-planner`

## Agents no Factor Code

### Primary Agents
- `swe` - Software Engineer principal
- `ai-framework` - Workflows de Story Generation

### Subagents (via prefetch)
- `swe-planner` - Planeja implementação
- `swe-coder-be` - Backend
- `swe-coder-fe` - Frontend
- `swe-code-review` - Code review
- `swe-bug-analyzer` - Análise de bugs
- `swe-pr-generator` - Geração de PRs
- `swe-qa-integration` - Integração QA
- `swe-debug-fe` - Debug frontend
- `swe-uiux` - UI/UX

## Como Testar

### 1. Iniciar a API

```bash
cd poc-remote-agents/api
bun run server.ts
```

### 2. Testar a API

```bash
# Listar tudo
curl http://localhost:3456/

# Buscar subagent
curl "http://localhost:3456/swe/subagent?name=planner"

# Buscar workflow
curl "http://localhost:3456/swe/workflow?name=swe"
```

### 3. Rodar o Factor Code

```bash
bun run dev
```

### 4. Usar os Commands

```
/implement US-001
/fix BUG-001
/pr
```

## Fluxo de Execução

1. Usuário executa `/implement`
2. Factor Code carrega agent `swe`
3. Agent faz prefetch do workflow da API
4. Workflow é injetado no prompt via `{{prefetch}}`
5. Agent executa, chamando subagents conforme necessário
6. Cada subagent faz prefetch de suas instruções
