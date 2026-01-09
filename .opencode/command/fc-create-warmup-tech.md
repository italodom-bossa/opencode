---
description: Gerar especificação técnica (warmup-tech)
agent: tech-lead
---

# /create-warmup-tech - Geração de Especificação Técnica

Este comando inicia o workflow de geração de especificações técnicas.

O agente `tech-lead` será carregado com as instruções do workflow via prefetch da API.

## Uso

```
/create-warmup-tech
/create-warmup-tech greenfield
/create-warmup-tech brownfield @./src
```

## Subagents Disponíveis

- `tech-lead-codebase-explorer` - Explora codebase e extrai informações técnicas
- `tech-lead-design-system-generator` - Gera design-system.md
- `tech-lead-warmup-tech-builder` - Constrói o documento warmup_tech.md
- `tech-lead-warmup-tech-discovery` - Coleta informações via perguntas estruturadas
- `tech-lead-warmup-tech-validator` - Valida qualidade e completude

## Tipos de Projeto

- **greenfield** - Projetos novos, sem codebase existente
- **brownfield** - Projetos existentes com análise de codebase

Iniciando geração de especificação técnica...
