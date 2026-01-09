# Observability Events - Complete Reference

## Overview

O OpenCode emite **39 tipos de eventos** via GlobalBus. Este documento detalha todos os payloads disponíveis para observabilidade.

---

## 1. MESSAGE EVENTS

### 1.1 message.updated

**Payload completo para role="assistant":**

```typescript
{
  type: "message.updated"
  properties: {
    info: {
      id: string                        // ID da mensagem
      sessionID: string                 // ID da sessão
      role: "assistant"
      time: {
        created: number                 // Timestamp início (ms)
        completed?: number              // Timestamp fim (ms)
      }
      modelID: string                   // Ex: "claude-opus-4-5-20251101"
      providerID: string                // Ex: "anthropic"
      agent: string                     // Ex: "default"
      path: {
        cwd: string
        root: string
      }
      cost: number                      // Custo em USD
      tokens: {
        input: number
        output: number
        reasoning: number               // Tokens de thinking
        cache: {
          read: number
          write: number
        }
      }
      finish?: string                   // "stop", "tool_call", etc
      error?: {
        name: string                    // Tipo do erro
        message: string
        statusCode?: number
        isRetryable?: boolean
      }
    }
  }
}
```

### 1.2 message.part.updated

#### ToolPart (execução de ferramentas)

```typescript
{
  type: "message.part.updated"
  properties: {
    part: {
      type: "tool"
      id: string
      sessionID: string
      messageID: string
      callID: string
      tool: string                      // "bash", "edit", "read", etc
      state: {
        status: "pending" | "running" | "completed" | "error"
        input: Record<string, any>      // Argumentos da tool
        output?: string                 // Resultado (se completed)
        error?: string                  // Mensagem (se error)
        title?: string
        metadata?: Record<string, any>
        time: {
          start: number
          end?: number
        }
      }
    }
    delta?: string
  }
}
```

#### TextPart (resposta de texto)

```typescript
{
  type: "message.part.updated"
  properties: {
    part: {
      type: "text"
      id: string
      sessionID: string
      messageID: string
      text: string
      time?: { start: number; end?: number }
    }
    delta?: string                      // Incremento de streaming
  }
}
```

#### ReasoningPart (chain-of-thought)

```typescript
{
  type: "message.part.updated"
  properties: {
    part: {
      type: "reasoning"
      id: string
      sessionID: string
      messageID: string
      text: string                      // Pensamento interno
      time: { start: number; end?: number }
    }
    delta?: string
  }
}
```

#### StepFinishPart (métricas por step)

```typescript
{
  type: "message.part.updated"
  properties: {
    part: {
      type: "step-finish"
      id: string
      sessionID: string
      messageID: string
      reason: string                    // "stop", "tool_call"
      cost: number
      tokens: {
        input: number
        output: number
        reasoning: number
        cache: { read: number; write: number }
      }
    }
  }
}
```

#### RetryPart (tentativas de retry)

```typescript
{
  type: "message.part.updated"
  properties: {
    part: {
      type: "retry"
      id: string
      sessionID: string
      messageID: string
      attempt: number
      error: {
        message: string
        statusCode?: number
        isRetryable: boolean
      }
      time: { created: number }
    }
  }
}
```

---

## 2. SESSION EVENTS

### 2.1 session.created / session.updated / session.deleted

```typescript
{
  type: "session.created" | "session.updated" | "session.deleted"
  properties: {
    info: {
      id: string
      projectID: string
      directory: string
      title: string
      version: string
      time: {
        created: number
        updated: number
        compacting?: number
        archived?: number
      }
      summary?: {
        additions: number
        deletions: number
        files: number
      }
    }
  }
}
```

### 2.2 session.status

```typescript
{
  type: "session.status"
  properties: {
    sessionID: string
    status:
      | { type: "idle" }
      | { type: "busy" }
      | { type: "retry"; attempt: number; message: string; next: number }
  }
}
```

### 2.3 session.error

```typescript
{
  type: "session.error"
  properties: {
    sessionID?: string
    error: {
      name: "ProviderAuthError" | "APIError" | "MessageAbortedError" | "UnknownError"
      message: string
      statusCode?: number
      isRetryable?: boolean
    }
  }
}
```

### 2.4 session.compacted

```typescript
{
  type: "session.compacted"
  properties: {
    sessionID: string
  }
}
```

### 2.5 session.diff

```typescript
{
  type: "session.diff"
  properties: {
    sessionID: string
    diff: [{
      path: string
      status: "added" | "deleted" | "modified"
      additions: number
      deletions: number
    }]
  }
}
```

---

## 3. PERMISSION EVENTS

### 3.1 permission.asked

```typescript
{
  type: "permission.asked"
  properties: {
    id: string
    sessionID: string
    permission: string                  // "bash", "edit", "write"
    patterns: string[]                  // Wildcards solicitados
    metadata: Record<string, any>
    always: string[]
    tool?: { messageID: string; callID: string }
  }
}
```

### 3.2 permission.replied

```typescript
{
  type: "permission.replied"
  properties: {
    sessionID: string
    requestID: string
    reply: "once" | "always" | "reject"
  }
}
```

---

## 4. FILE EVENTS

### 4.1 file.edited

```typescript
{
  type: "file.edited"
  properties: {
    file: string                        // Caminho absoluto
  }
}
```

### 4.2 file.watcher.updated

```typescript
{
  type: "file.watcher.updated"
  properties: {
    file: string
    event: "add" | "change" | "unlink"
  }
}
```

---

## 5. PTY EVENTS

### 5.1 pty.created / pty.updated

```typescript
{
  type: "pty.created" | "pty.updated"
  properties: {
    info: {
      id: string
      title: string
      command: string
      args: string[]
      cwd: string
      status: "running" | "exited"
      pid: number
    }
  }
}
```

### 5.2 pty.exited

```typescript
{
  type: "pty.exited"
  properties: {
    id: string
    exitCode: number
  }
}
```

---

## 6. OTHER EVENTS

| Event | Payload |
|-------|---------|
| `todo.updated` | `{ sessionID, todos: [{ id, content, status, priority }] }` |
| `command.executed` | `{ name, sessionID, arguments, messageID }` |
| `vcs.branch.updated` | `{ branch?: string }` |
| `project.updated` | `{ id, worktree, name, time, sandboxes }` |
| `mcp.tools.changed` | `{ server: string }` |
| `lsp.client.diagnostics` | `{ serverID, path }` |
| `installation.updated` | `{ version }` |
| `installation.update-available` | `{ version }` |
| `server.connected` | `{}` |
| `global.disposed` | `{}` |

---

## Observability Implementation Example

```typescript
import { GlobalBus } from "@/bus/global"
import { appendFileSync, writeFileSync } from "fs"

const LOG_FILE = "observability.log"

writeFileSync(LOG_FILE, `--- Started: ${new Date().toISOString()} ---\n`)

GlobalBus.on("event", ({ payload }) => {
  const timestamp = new Date().toISOString()
  const type = payload.type
  const props = payload.properties

  // Tokens & Cost
  if (type === "message.updated" && props?.info?.role === "assistant") {
    const { tokens, cost, modelID, time } = props.info
    const duration = time.completed ? time.completed - time.created : null
    appendFileSync(LOG_FILE,
      `[${timestamp}] MESSAGE model=${modelID} tokens_in=${tokens?.input} tokens_out=${tokens?.output} ` +
      `cache_read=${tokens?.cache?.read} cache_write=${tokens?.cache?.write} ` +
      `cost=$${cost?.toFixed(6)} duration=${duration}ms\n`
    )
  }

  // Tool Execution
  if (type === "message.part.updated" && props?.part?.type === "tool") {
    const { tool, state, callID } = props.part
    const duration = state.time?.end ? state.time.end - state.time.start : null
    appendFileSync(LOG_FILE,
      `[${timestamp}] TOOL name=${tool} status=${state.status} callID=${callID} duration=${duration}ms\n`
    )
  }

  // Session Status
  if (type === "session.status") {
    const { sessionID, status } = props
    if (status.type === "retry") {
      appendFileSync(LOG_FILE,
        `[${timestamp}] RETRY session=${sessionID} attempt=${status.attempt} message=${status.message}\n`
      )
    }
  }

  // Errors
  if (type === "session.error") {
    appendFileSync(LOG_FILE,
      `[${timestamp}] ERROR session=${props.sessionID} name=${props.error?.name} message=${props.error?.message}\n`
    )
  }

  // Permissions
  if (type === "permission.asked") {
    appendFileSync(LOG_FILE,
      `[${timestamp}] PERMISSION_ASK session=${props.sessionID} permission=${props.permission} patterns=${props.patterns?.join(",")}\n`
    )
  }
  if (type === "permission.replied") {
    appendFileSync(LOG_FILE,
      `[${timestamp}] PERMISSION_REPLY session=${props.sessionID} reply=${props.reply}\n`
    )
  }

  // File Changes
  if (type === "file.edited") {
    appendFileSync(LOG_FILE, `[${timestamp}] FILE_EDIT path=${props.file}\n`)
  }

  // PTY
  if (type === "pty.exited") {
    appendFileSync(LOG_FILE, `[${timestamp}] PTY_EXIT id=${props.id} exitCode=${props.exitCode}\n`)
  }
})
```

---

## Metrics Summary

| Categoria | Eventos | Métricas Disponíveis |
|-----------|---------|---------------------|
| **Tokens** | message.updated, step-finish | input, output, reasoning, cache.read, cache.write |
| **Cost** | message.updated, step-finish | USD por mensagem/step |
| **Duration** | message.updated, tool parts | Tempo de resposta em ms |
| **Tools** | message.part.updated (tool) | Nome, status, input, output, duração |
| **Errors** | session.error, retry parts | Tipo, statusCode, isRetryable |
| **Session** | session.status | idle/busy/retry, attempts |
| **Security** | permission.* | Padrões solicitados, decisões |
| **Files** | file.edited, file.watcher | Paths modificados |
| **Process** | pty.* | Exit codes, comandos |
