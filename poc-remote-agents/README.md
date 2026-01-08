# POC: AI Framework Remote Agents

Integração do OpenCode com AI Framework via prefetch de prompts remotos.

## Arquitetura

```
OpenCode                          API Local (3456)              AI Framework
────────────────────────────────────────────────────────────────────────────

  Agent: ai-framework             GET /command?name=X           src/core/roles/
  ┌─────────────────────┐         ┌─────────────────┐          ┌──────────────┐
  │ prefetch:           │ ──────► │ Serve markdown  │ ◄─────── │ commands/*.md│
  │   url: localhost    │         │ do ai-framework │          │ agents/*.md  │
  │   key: workflow     │         └─────────────────┘          └──────────────┘
  │                     │                │
  │ prompt:             │                │
  │   {{prefetch}}      │ ◄──────────────┘
  │   injetado aqui     │
  └─────────────────────┘

  Command: /initiative-start
  ┌─────────────────────┐
  │ agent: ai-framework │
  │ Usa o agent acima   │
  └─────────────────────┘
```

## Componentes

### 1. API Local (`poc-remote-agents/api/server.ts`)
- Serve markdowns do ai-framework
- Rota: `GET /command?name=initiative-start`
- Retorna JSON: `{ command, content }`

### 2. Agent `ai-framework` (`packages/opencode/src/agent/agent.ts`)
- Tem prefetch configurado para buscar o workflow
- Placeholder `{{prefetch}}` é substituído pelo conteúdo

### 3. Command `/initiative-start` (`.opencode/command/initiative-start.md`)
- Usa o agent `ai-framework`
- Inicia o workflow de Story Generation

## Como Testar

### 1. Iniciar a API

```bash
cd poc-remote-agents/api
bun run server.ts
```

### 2. Testar a API

```bash
# Health check
curl http://localhost:3456/health

# Listar commands disponíveis
curl http://localhost:3456/commands

# Buscar um command
curl "http://localhost:3456/command?name=initiative-start"
```

### 3. Rodar o OpenCode

```bash
cd /path/to/opencode-fork
bun install
bun run dev
```

### 4. Usar o Command

No OpenCode:
- Pressione Tab para alternar para o agent `ai-framework`
- Ou digite `/initiative-start`

## Validação

- **Prompt remoto funciona**: O workflow é carregado da API via prefetch
- **Integração ai-framework**: Commands do ai-framework acessíveis no OpenCode
- **Arquitetura escalável**: Fácil adicionar mais commands/agents

## Próximos Passos

1. Autenticação na API
2. Múltiplos workflows (create-us, create-warmup-tech)
3. Cache de prompts
4. Deploy da API em produção
