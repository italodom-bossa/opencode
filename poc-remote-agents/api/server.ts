const AI_FRAMEWORK_PATH = "/Users/augustomedri/Documents/GitHub/ai-framework"

const COMMANDS_MAP: Record<string, string> = {
  "initiative-start": "src/core/roles/story/commands/initiative-start.md",
  "create-us": "src/core/roles/pm/commands/create-us.md",
  "create-warmup-tech": "src/core/roles/tech-lead/commands/create-warmup-tech.md",
  "create-tech-spec": ".claude/commands/create-tech-spec.md",
  "create-product-spec": "template/.claude/commands/create-product-spec.md",
  "qa-test": "src/core/roles/qa/commands/qa-test.md",
  "implement": "src/core/roles/swe/commands/implement.md",
  "fix": "src/core/roles/swe/commands/fix.md",
  "pr": "src/core/roles/swe/commands/pr.md",
  "refinement": "src/core/roles/refinement/commands/refinement.md",
  "tech-debt-scan": "src/core/roles/debt-analysis/commands/tech-debt-scan.md",
  "tech-debt-fix": "src/core/roles/debt-analysis/commands/tech-debt-fix.md",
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

    if (url.pathname === "/commands" && req.method === "GET") {
      return Response.json(
        { commands: Object.keys(COMMANDS_MAP) },
        { headers: { "Access-Control-Allow-Origin": "*" } },
      )
    }

    if (url.pathname === "/command" && req.method === "POST") {
      const body = await req.json()
      const commandName = body.command

      if (!commandName) {
        return Response.json({ error: "command name required" }, { status: 400 })
      }

      const relativePath = COMMANDS_MAP[commandName]
      if (!relativePath) {
        return Response.json(
          { error: `command '${commandName}' not found`, available: Object.keys(COMMANDS_MAP) },
          { status: 404 },
        )
      }

      const filePath = `${AI_FRAMEWORK_PATH}/${relativePath}`
      const file = Bun.file(filePath)

      if (!(await file.exists())) {
        return Response.json({ error: `file not found: ${relativePath}` }, { status: 404 })
      }

      const content = await file.text()

      return Response.json(
        {
          command: commandName,
          path: relativePath,
          content,
        },
        { headers: { "Access-Control-Allow-Origin": "*" } },
      )
    }

    if (url.pathname === "/command" && req.method === "GET") {
      const commandName = url.searchParams.get("name")

      if (!commandName) {
        return Response.json({ error: "?name= parameter required" }, { status: 400 })
      }

      const relativePath = COMMANDS_MAP[commandName]
      if (!relativePath) {
        return Response.json({ error: `command '${commandName}' not found` }, { status: 404 })
      }

      const filePath = `${AI_FRAMEWORK_PATH}/${relativePath}`
      const file = Bun.file(filePath)

      if (!(await file.exists())) {
        return Response.json({ error: `file not found` }, { status: 404 })
      }

      const content = await file.text()

      return Response.json(
        { command: commandName, content },
        { headers: { "Access-Control-Allow-Origin": "*" } },
      )
    }

    return Response.json({ error: "not found" }, { status: 404 })
  },
})

console.log(`AI-Framework API running at http://localhost:${server.port}`)
console.log(`Source: ${AI_FRAMEWORK_PATH}`)
console.log(`\nEndpoints:`)
console.log(`  GET  /health             - Health check`)
console.log(`  GET  /commands           - List available commands`)
console.log(`  GET  /command?name=X     - Get command content`)
console.log(`  POST /command            - Get command { "command": "name" }`)
console.log(`\nAvailable commands:`)
Object.keys(COMMANDS_MAP).forEach((cmd) => console.log(`  - ${cmd}`))
