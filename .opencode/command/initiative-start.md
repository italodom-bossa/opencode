---
description: Iniciar workflow de Story Generation do AI Framework
agent: ai-framework
---

# /initiative-start - Story Context Preparation

Este comando inicia o workflow de preparação de contexto para geração de User Stories.

O agente `ai-framework` será carregado com as instruções do workflow via prefetch da API local.

## Pré-requisitos

- API do AI Framework rodando em http://localhost:3456
- Arquivo warmup-tech.md preenchido no projeto

## Execução

O workflow irá:
1. Validar se warmup-tech.md existe e está completo
2. Classificar a iniciativa (Atomic/Focused/Wide)
3. Extrair contexto de negócio
4. Propor User Stories para aprovação
5. Criar as User Stories aprovadas

Iniciando workflow...
