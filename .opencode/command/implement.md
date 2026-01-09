---
description: Implementar uma User Story ou feature
agent: swe
---

# /implement - Implementação de User Story

Este comando inicia o workflow de implementação de código.

O agente `swe` será carregado com as instruções do workflow via prefetch da API.

## Uso

```
/implement US-001
/implement "adicionar botão de login"
```

## Subagents Disponíveis

- `swe-planner` - Planeja a implementação
- `swe-coder-be` - Implementa backend
- `swe-coder-fe` - Implementa frontend
- `swe-code-review` - Revisa o código
- `swe-qa-integration` - Integra com QA

Iniciando implementação...
