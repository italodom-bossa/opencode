const AI_FRAMEWORK_PATH = "/home/gluz/code/bossa-labs/ai-framework/"

const COMMANDS_MAP: Record<string, string> = {
  "initiative-start": "src/core/roles/story/commands/initiative-start.md",
  "create-us": "src/core/roles/pm/commands/create-us.md",
  "create-warmup-tech": "src/core/roles/tech-lead/commands/create-warmup-tech.md",
  "create-tech-spec": ".claude/commands/create-tech-spec.md",
  "create-product-spec": "template/.claude/commands/create-product-spec.md",
  "qa-test": "src/core/roles/qa/commands/qa-test.md",
  "refinement": "src/core/roles/refinement/commands/refinement.md",
  "tech-debt-scan": "src/core/roles/debt-analysis/commands/tech-debt-scan.md",
  "tech-debt-fix": "src/core/roles/debt-analysis/commands/tech-debt-fix.md",
  "swe-implement": "src/core/roles/swe/commands/implement.md",
  "swe-fix": "src/core/roles/swe/commands/fix.md",
  "swe-pr": "src/core/roles/swe/commands/pr.md",
}

const SWE_SUBAGENTS_MAP: Record<string, string> = {
  "bug-analyzer": "src/core/roles/swe/subagents/bug-analyzer-agent.md",
  "code-quality-gate": "src/core/roles/swe/subagents/code-quality-gate-agent.md",
  "code-review": "src/core/roles/swe/subagents/code-review-agent.md",
  "coder-be": "src/core/roles/swe/subagents/coder-be-agent.md",
  "coder-fe": "src/core/roles/swe/subagents/coder-fe-agent.md",
  "debug-fe": "src/core/roles/swe/subagents/debug-fe-agent.md",
  "doc-sync": "src/core/roles/swe/subagents/doc-sync-agent.md",
  "environment-validator": "src/core/roles/swe/subagents/environment-validator-agent.md",
  "plan-review": "src/core/roles/swe/subagents/plan-review-agent.md",
  "planner": "src/core/roles/swe/subagents/planner-agent.md",
  "pr-generator": "src/core/roles/swe/subagents/pr-generator-agent.md",
  "qa-integration": "src/core/roles/swe/subagents/qa-integration-agent.md",
  "uiux": "src/core/roles/swe/subagents/uiux-agent.md",
  "us-planner": "src/core/roles/swe/subagents/us-planner-agent.md",
}

const SWE_TEMPLATES_MAP: Record<string, string> = {
  "pr-summary": "src/core/roles/swe/templates/template-pr-summary.md",
}

const SWE_WORKFLOWS_MAP: Record<string, string> = {
  "swe": "src/core/roles/swe/swe.md",
  "swe-orchestration": "src/core/roles/swe/docs/swe-orchestration-guide.md",
}

const TECH_LEAD_SUBAGENTS_MAP: Record<string, string> = {
  "codebase-explorer": "src/core/roles/tech-lead/subagents/codebase-explorer-agent.md",
  "design-system-generator": "src/core/roles/tech-lead/subagents/design-system-generator-agent.md",
  "warmup-tech-builder": "src/core/roles/tech-lead/subagents/warmup-tech-builder-agent.md",
  "warmup-tech-discovery": "src/core/roles/tech-lead/subagents/warmup-tech-discovery-agent.md",
  "warmup-tech-validator": "src/core/roles/tech-lead/subagents/warmup-tech-validator-agent.md",
}

const TECH_LEAD_TEMPLATES_MAP: Record<string, string> = {
  "design-system": "src/core/roles/tech-lead/templates/design-system.md",
  "warmup-tech": "src/core/roles/tech-lead/templates/warmup-tech.md",
}

const TECH_LEAD_WORKFLOWS_MAP: Record<string, string> = {
  "tech-lead": "src/core/roles/tech-lead/tech-lead.md",
}

async function serveFile(relativePath: string, name: string, type: string) {
  const filePath = `${AI_FRAMEWORK_PATH}/${relativePath}`
  const file = Bun.file(filePath)

  if (!(await file.exists())) {
    return Response.json({ error: `file not found: ${relativePath}` }, { status: 404 })
  }

  const content = await file.text()
  return Response.json(
    { name, type, path: relativePath, content },
    { headers: { "Access-Control-Allow-Origin": "*" } },
  )
}

const server = Bun.serve({
  port: 3456,
  async fetch(req) {
    const url = new URL(req.url)

    if (req.method === "OPTIONS") {
      return new Response(null, {
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type",
        },
      })
    }

    if (url.pathname === "/health") {
      return Response.json({ status: "ok", source: "ai-framework" })
    }

    if (url.pathname === "/" && req.method === "GET") {
      return Response.json(
        {
          commands: Object.keys(COMMANDS_MAP),
          swe: {
            subagents: Object.keys(SWE_SUBAGENTS_MAP),
            templates: Object.keys(SWE_TEMPLATES_MAP),
            workflows: Object.keys(SWE_WORKFLOWS_MAP),
          },
          "tech-lead": {
            subagents: Object.keys(TECH_LEAD_SUBAGENTS_MAP),
            templates: Object.keys(TECH_LEAD_TEMPLATES_MAP),
            workflows: Object.keys(TECH_LEAD_WORKFLOWS_MAP),
          },
        },
        { headers: { "Access-Control-Allow-Origin": "*" } },
      )
    }

    if (url.pathname === "/command" && req.method === "GET") {
      const name = url.searchParams.get("name")
      if (!name) return Response.json({ error: "?name= required" }, { status: 400 })

      const path = COMMANDS_MAP[name]
      if (!path) {
        return Response.json({ error: `command '${name}' not found`, available: Object.keys(COMMANDS_MAP) }, { status: 404 })
      }
      return serveFile(path, name, "command")
    }

    if (url.pathname === "/swe/subagent" && req.method === "GET") {
      const name = url.searchParams.get("name")
      if (!name) return Response.json({ error: "?name= required" }, { status: 400 })

      const path = SWE_SUBAGENTS_MAP[name]
      if (!path) {
        return Response.json({ error: `subagent '${name}' not found`, available: Object.keys(SWE_SUBAGENTS_MAP) }, { status: 404 })
      }
      return serveFile(path, name, "swe-subagent")
    }

    if (url.pathname === "/swe/template" && req.method === "GET") {
      const name = url.searchParams.get("name")
      if (!name) return Response.json({ error: "?name= required" }, { status: 400 })

      const path = SWE_TEMPLATES_MAP[name]
      if (!path) {
        return Response.json({ error: `template '${name}' not found`, available: Object.keys(SWE_TEMPLATES_MAP) }, { status: 404 })
      }
      return serveFile(path, name, "swe-template")
    }

    if (url.pathname === "/swe/workflow" && req.method === "GET") {
      const name = url.searchParams.get("name")
      if (!name) return Response.json({ error: "?name= required" }, { status: 400 })

      const path = SWE_WORKFLOWS_MAP[name]
      if (!path) {
        return Response.json({ error: `workflow '${name}' not found`, available: Object.keys(SWE_WORKFLOWS_MAP) }, { status: 404 })
      }
      return serveFile(path, name, "swe-workflow")
    }

    if (url.pathname === "/tech-lead/subagent" && req.method === "GET") {
      const name = url.searchParams.get("name")
      if (!name) return Response.json({ error: "?name= required" }, { status: 400 })

      const path = TECH_LEAD_SUBAGENTS_MAP[name]
      if (!path) {
        return Response.json({ error: `subagent '${name}' not found`, available: Object.keys(TECH_LEAD_SUBAGENTS_MAP) }, { status: 404 })
      }
      return serveFile(path, name, "tech-lead-subagent")
    }

    if (url.pathname === "/tech-lead/template" && req.method === "GET") {
      const name = url.searchParams.get("name")
      if (!name) return Response.json({ error: "?name= required" }, { status: 400 })

      const path = TECH_LEAD_TEMPLATES_MAP[name]
      if (!path) {
        return Response.json({ error: `template '${name}' not found`, available: Object.keys(TECH_LEAD_TEMPLATES_MAP) }, { status: 404 })
      }
      return serveFile(path, name, "tech-lead-template")
    }

    if (url.pathname === "/tech-lead/workflow" && req.method === "GET") {
      const name = url.searchParams.get("name")
      if (!name) return Response.json({ error: "?name= required" }, { status: 400 })

      const path = TECH_LEAD_WORKFLOWS_MAP[name]
      if (!path) {
        return Response.json({ error: `workflow '${name}' not found`, available: Object.keys(TECH_LEAD_WORKFLOWS_MAP) }, { status: 404 })
      }
      return serveFile(path, name, "tech-lead-workflow")
    }

    return Response.json({ error: "not found" }, { status: 404 })
  },
})

console.log(`\n🚀 AI-Framework API running at http://localhost:${server.port}`)
console.log(`📁 Source: ${AI_FRAMEWORK_PATH}`)
console.log(`\n📡 Endpoints:`)
console.log(`  GET  /                            - List all available resources`)
console.log(`  GET  /health                      - Health check`)
console.log(`  GET  /command?name=X              - Get command`)
console.log(`  GET  /swe/subagent?name=X         - Get SWE subagent`)
console.log(`  GET  /swe/template?name=X         - Get SWE template`)
console.log(`  GET  /swe/workflow?name=X         - Get SWE workflow`)
console.log(`  GET  /tech-lead/subagent?name=X   - Get Tech Lead subagent`)
console.log(`  GET  /tech-lead/template?name=X   - Get Tech Lead template`)
console.log(`  GET  /tech-lead/workflow?name=X   - Get Tech Lead workflow`)
console.log(`\n📋 Commands (${Object.keys(COMMANDS_MAP).length}):`)
Object.keys(COMMANDS_MAP).forEach((cmd) => console.log(`    - ${cmd}`))
console.log(`\n🤖 SWE Subagents (${Object.keys(SWE_SUBAGENTS_MAP).length}):`)
Object.keys(SWE_SUBAGENTS_MAP).forEach((agent) => console.log(`    - ${agent}`))
console.log(`\n📄 SWE Templates (${Object.keys(SWE_TEMPLATES_MAP).length}):`)
Object.keys(SWE_TEMPLATES_MAP).forEach((tpl) => console.log(`    - ${tpl}`))
console.log(`\n🔄 SWE Workflows (${Object.keys(SWE_WORKFLOWS_MAP).length}):`)
Object.keys(SWE_WORKFLOWS_MAP).forEach((wf) => console.log(`    - ${wf}`))
console.log(`\n🏗️ Tech Lead Subagents (${Object.keys(TECH_LEAD_SUBAGENTS_MAP).length}):`)
Object.keys(TECH_LEAD_SUBAGENTS_MAP).forEach((agent) => console.log(`    - ${agent}`))
console.log(`\n📄 Tech Lead Templates (${Object.keys(TECH_LEAD_TEMPLATES_MAP).length}):`)
Object.keys(TECH_LEAD_TEMPLATES_MAP).forEach((tpl) => console.log(`    - ${tpl}`))
console.log(`\n🔄 Tech Lead Workflows (${Object.keys(TECH_LEAD_WORKFLOWS_MAP).length}):`)
Object.keys(TECH_LEAD_WORKFLOWS_MAP).forEach((wf) => console.log(`    - ${wf}`))
