---
description: Gerar Pull Request
agent: swe
---

# /pr - Geração de Pull Request

Este comando gera um Pull Request com descrição detalhada.

## Uso

```
/pr
/pr --draft
```

## Subagents Disponíveis

- `swe-pr-generator` - Gera o PR
- `swe-code-review` - Revisa antes do PR

O PR será gerado com:
- Título descritivo
- Resumo das mudanças
- Screenshots (se aplicável)
- Checklist de review

Gerando Pull Request...
