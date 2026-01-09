---
description: Corrigir um bug ou problema
agent: swe
---

# /fix - Correção de Bug

Este comando inicia o workflow de correção de bugs.

## Uso

```
/fix BUG-001
/fix "erro no login"
```

## Subagents Disponíveis

- `swe-bug-analyzer` - Analisa o bug
- `swe-debug-fe` - Debug frontend
- `swe-coder-be` - Corrige backend
- `swe-coder-fe` - Corrige frontend
- `swe-code-review` - Revisa a correção

Iniciando análise do bug...
