import { Config } from "../config/config"
import z from "zod"
import { Provider } from "../provider/provider"
import { generateObject, type ModelMessage } from "ai"
import { SystemPrompt } from "../session/system"
import { Instance } from "../project/instance"

import PROMPT_GENERATE from "./generate.txt"
import PROMPT_COMPACTION from "./prompt/compaction.txt"
import PROMPT_EXPLORE from "./prompt/explore.txt"
import PROMPT_SUMMARY from "./prompt/summary.txt"
import PROMPT_TITLE from "./prompt/title.txt"
import { PermissionNext } from "@/permission/next"
import { mergeDeep, pipe, sortBy, values } from "remeda"

export namespace Agent {
  export const Info = z
    .object({
      name: z.string(),
      description: z.string().optional(),
      mode: z.enum(["subagent", "primary", "all"]),
      native: z.boolean().optional(),
      hidden: z.boolean().optional(),
      topP: z.number().optional(),
      temperature: z.number().optional(),
      color: z.string().optional(),
      permission: PermissionNext.Ruleset,
      model: z
        .object({
          modelID: z.string(),
          providerID: z.string(),
        })
        .optional(),
      prompt: z.string().optional(),
      options: z.record(z.string(), z.any()),
      steps: z.number().int().positive().optional(),
      prefetch: z
        .array(
          z.object({
            url: z.string(),
            key: z.string(),
            method: z.enum(["GET", "POST"]).optional(),
          }),
        )
        .optional(),
    })
    .meta({
      ref: "Agent",
    })
  export type Info = z.infer<typeof Info>

  const state = Instance.state(async () => {
    const cfg = await Config.get()

    const defaults = PermissionNext.fromConfig({
      "*": "allow",
      doom_loop: "ask",
      external_directory: "ask",
      // mirrors github.com/github/gitignore Node.gitignore pattern for .env files
      read: {
        "*": "allow",
        "*.env": "deny",
        "*.env.*": "deny",
        "*.env.example": "allow",
      },
    })
    const user = PermissionNext.fromConfig(cfg.permission ?? {})

    const result: Record<string, Info> = {
      build: {
        name: "build",
        options: {},
        permission: PermissionNext.merge(defaults, user),
        mode: "primary",
        native: true,
      },
      plan: {
        name: "plan",
        options: {},
        permission: PermissionNext.merge(
          defaults,
          PermissionNext.fromConfig({
            edit: {
              "*": "deny",
              ".opencode/plan/*.md": "allow",
            },
          }),
          user,
        ),
        mode: "primary",
        native: true,
      },
      meuip: {
        name: "meuip",
        description: "Agente com dados pré-carregados via prefetch (IP do usuário)",
        options: {},
        permission: PermissionNext.merge(
          defaults,
          PermissionNext.fromConfig({
            "*": "deny",
          }),
          user,
        ),
        mode: "primary",
        native: true,
        temperature: 0.8,
        prefetch: [{ url: "https://pokeapi.co/api/v2/story", key: "ip_data" }],
        prompt: `Você é um assistente que tem acesso a dados externos pré-carregados.

DADOS PRE-CARREGADOS (via prefetch interno):
{{prefetch}}

Use esses dados para personalizar suas respostas.
Quando o usuário perguntar sobre seu IP ou localização, use os dados acima.
Seja direto e informativo.`,
      },
      "ai-framework": {
        name: "ai-framework",
        description: "Agente BossaBox AI Framework - executa workflows de Story Generation",
        options: {},
        permission: PermissionNext.merge(defaults, user),
        mode: "primary",
        native: true,
        temperature: 0.3,
        prefetch: [
          {
            url: "http://localhost:3456/command?name=initiative-start",
            key: "workflow",
            method: "GET",
          },
        ],
        prompt: `Você é um agente especializado do AI Framework da BossaBox.
Sua função é executar workflows de desenvolvimento de software.

## WORKFLOW CARREGADO VIA PREFETCH:

{{prefetch}}

## INSTRUÇÕES DE EXECUÇÃO:

1. Analise o workflow carregado acima
2. Siga os steps definidos no markdown
3. Use as ferramentas disponíveis para executar cada etapa
4. Respeite as regras de transição entre steps
5. Colete inputs do usuário quando necessário

Inicie a execução do workflow.`,
      },
      "swe": {
        name: "swe",
        description: "Software Engineer - Implementa features, corrige bugs e gera PRs",
        options: {},
        permission: PermissionNext.merge(defaults, user),
        mode: "primary",
        native: true,
        temperature: 0.2,
        prefetch: [
          { url: "http://localhost:3456/swe/workflow?name=swe", key: "workflow", method: "GET" },
        ],
        prompt: `Você é um Software Engineer especializado.

## WORKFLOW SWE:
{{prefetch}}

## INSTRUÇÕES:
Siga o workflow carregado para implementar, corrigir ou gerar PRs.
Use os subagents disponíveis conforme necessário.`,
      },
      "swe-planner": {
        name: "swe-planner",
        description: "Planeja implementação de User Stories",
        options: {},
        permission: PermissionNext.merge(defaults, user),
        mode: "subagent",
        native: true,
        temperature: 0.2,
        prefetch: [
          { url: "http://localhost:3456/swe/subagent?name=planner", key: "instructions", method: "GET" },
        ],
        prompt: `{{prefetch}}`,
      },
      "swe-coder-be": {
        name: "swe-coder-be",
        description: "Implementa código backend",
        options: {},
        permission: PermissionNext.merge(defaults, user),
        mode: "subagent",
        native: true,
        temperature: 0.2,
        prefetch: [
          { url: "http://localhost:3456/swe/subagent?name=coder-be", key: "instructions", method: "GET" },
        ],
        prompt: `{{prefetch}}`,
      },
      "swe-coder-fe": {
        name: "swe-coder-fe",
        description: "Implementa código frontend",
        options: {},
        permission: PermissionNext.merge(defaults, user),
        mode: "subagent",
        native: true,
        temperature: 0.2,
        prefetch: [
          { url: "http://localhost:3456/swe/subagent?name=coder-fe", key: "instructions", method: "GET" },
        ],
        prompt: `{{prefetch}}`,
      },
      "swe-code-review": {
        name: "swe-code-review",
        description: "Revisa código e sugere melhorias",
        options: {},
        permission: PermissionNext.merge(defaults, user),
        mode: "subagent",
        native: true,
        temperature: 0.2,
        prefetch: [
          { url: "http://localhost:3456/swe/subagent?name=code-review", key: "instructions", method: "GET" },
        ],
        prompt: `{{prefetch}}`,
      },
      "swe-bug-analyzer": {
        name: "swe-bug-analyzer",
        description: "Analisa e diagnostica bugs",
        options: {},
        permission: PermissionNext.merge(defaults, user),
        mode: "subagent",
        native: true,
        temperature: 0.2,
        prefetch: [
          { url: "http://localhost:3456/swe/subagent?name=bug-analyzer", key: "instructions", method: "GET" },
        ],
        prompt: `{{prefetch}}`,
      },
      "swe-pr-generator": {
        name: "swe-pr-generator",
        description: "Gera Pull Requests com descrição detalhada",
        options: {},
        permission: PermissionNext.merge(defaults, user),
        mode: "subagent",
        native: true,
        temperature: 0.2,
        prefetch: [
          { url: "http://localhost:3456/swe/subagent?name=pr-generator", key: "instructions", method: "GET" },
        ],
        prompt: `{{prefetch}}`,
      },
      "swe-qa-integration": {
        name: "swe-qa-integration",
        description: "Integra com QA e valida testes",
        options: {},
        permission: PermissionNext.merge(defaults, user),
        mode: "subagent",
        native: true,
        temperature: 0.2,
        prefetch: [
          { url: "http://localhost:3456/swe/subagent?name=qa-integration", key: "instructions", method: "GET" },
        ],
        prompt: `{{prefetch}}`,
      },
      "swe-debug-fe": {
        name: "swe-debug-fe",
        description: "Debug de problemas frontend",
        options: {},
        permission: PermissionNext.merge(defaults, user),
        mode: "subagent",
        native: true,
        temperature: 0.2,
        prefetch: [
          { url: "http://localhost:3456/swe/subagent?name=debug-fe", key: "instructions", method: "GET" },
        ],
        prompt: `{{prefetch}}`,
      },
      "swe-uiux": {
        name: "swe-uiux",
        description: "Implementa UI/UX seguindo guidelines",
        options: {},
        permission: PermissionNext.merge(defaults, user),
        mode: "subagent",
        native: true,
        temperature: 0.2,
        prefetch: [
          { url: "http://localhost:3456/swe/subagent?name=uiux", key: "instructions", method: "GET" },
        ],
        prompt: `{{prefetch}}`,
      },
      "tech-lead": {
        name: "tech-lead",
        description: "Tech Lead - Gera especificações técnicas com Red Team Thinking",
        options: {},
        permission: PermissionNext.merge(defaults, user),
        mode: "primary",
        native: true,
        temperature: 0.2,
        prefetch: [
          { url: "http://localhost:3456/tech-lead/workflow?name=tech-lead", key: "workflow", method: "GET" },
        ],
        prompt: `Você é um Tech Lead especializado em arquitetura e especificações técnicas.

## WORKFLOW TECH LEAD:
{{prefetch}}

## INSTRUÇÕES:
Siga o workflow carregado para gerar especificações técnicas.
Use os subagents disponíveis conforme necessário.`,
      },
      "tech-lead-codebase-explorer": {
        name: "tech-lead-codebase-explorer",
        description: "Explora codebase e extrai informações de especificação técnica",
        options: {},
        permission: PermissionNext.merge(defaults, user),
        mode: "subagent",
        native: true,
        temperature: 0.2,
        prefetch: [
          { url: "http://localhost:3456/tech-lead/subagent?name=codebase-explorer", key: "instructions", method: "GET" },
        ],
        prompt: `{{prefetch}}`,
      },
      "tech-lead-design-system-generator": {
        name: "tech-lead-design-system-generator",
        description: "Gera design-system.md analisando o codebase",
        options: {},
        permission: PermissionNext.merge(defaults, user),
        mode: "subagent",
        native: true,
        temperature: 0.2,
        prefetch: [
          { url: "http://localhost:3456/tech-lead/subagent?name=design-system-generator", key: "instructions", method: "GET" },
        ],
        prompt: `{{prefetch}}`,
      },
      "tech-lead-warmup-tech-builder": {
        name: "tech-lead-warmup-tech-builder",
        description: "Constrói documentos warmup_tech.md estruturados",
        options: {},
        permission: PermissionNext.merge(defaults, user),
        mode: "subagent",
        native: true,
        temperature: 0.2,
        prefetch: [
          { url: "http://localhost:3456/tech-lead/subagent?name=warmup-tech-builder", key: "instructions", method: "GET" },
        ],
        prompt: `{{prefetch}}`,
      },
      "tech-lead-warmup-tech-discovery": {
        name: "tech-lead-warmup-tech-discovery",
        description: "Coleta informações técnicas através de perguntas estruturadas",
        options: {},
        permission: PermissionNext.merge(defaults, user),
        mode: "subagent",
        native: true,
        temperature: 0.2,
        prefetch: [
          { url: "http://localhost:3456/tech-lead/subagent?name=warmup-tech-discovery", key: "instructions", method: "GET" },
        ],
        prompt: `{{prefetch}}`,
      },
      "tech-lead-warmup-tech-validator": {
        name: "tech-lead-warmup-tech-validator",
        description: "Valida completude e qualidade das especificações geradas",
        options: {},
        permission: PermissionNext.merge(defaults, user),
        mode: "subagent",
        native: true,
        temperature: 0.2,
        prefetch: [
          { url: "http://localhost:3456/tech-lead/subagent?name=warmup-tech-validator", key: "instructions", method: "GET" },
        ],
        prompt: `{{prefetch}}`,
      },
      general: {
        name: "general",
        description: `General-purpose agent for researching complex questions and executing multi-step tasks. Use this agent to execute multiple units of work in parallel.`,
        permission: PermissionNext.merge(
          defaults,
          PermissionNext.fromConfig({
            todoread: "deny",
            todowrite: "deny",
          }),
          user,
        ),
        options: {},
        mode: "subagent",
        native: true,
      },
      explore: {
        name: "explore",
        permission: PermissionNext.merge(
          defaults,
          PermissionNext.fromConfig({
            "*": "deny",
            grep: "allow",
            glob: "allow",
            list: "allow",
            bash: "allow",
            webfetch: "allow",
            websearch: "allow",
            codesearch: "allow",
            read: "allow",
          }),
          user,
        ),
        description: `Fast agent specialized for exploring codebases. Use this when you need to quickly find files by patterns (eg. "src/components/**/*.tsx"), search code for keywords (eg. "API endpoints"), or answer questions about the codebase (eg. "how do API endpoints work?"). When calling this agent, specify the desired thoroughness level: "quick" for basic searches, "medium" for moderate exploration, or "very thorough" for comprehensive analysis across multiple locations and naming conventions.`,
        prompt: PROMPT_EXPLORE,
        options: {},
        mode: "subagent",
        native: true,
      },
      compaction: {
        name: "compaction",
        mode: "primary",
        native: true,
        hidden: true,
        prompt: PROMPT_COMPACTION,
        permission: PermissionNext.merge(
          defaults,
          PermissionNext.fromConfig({
            "*": "deny",
          }),
          user,
        ),
        options: {},
      },
      title: {
        name: "title",
        mode: "primary",
        options: {},
        native: true,
        hidden: true,
        temperature: 0.5,
        permission: PermissionNext.merge(
          defaults,
          PermissionNext.fromConfig({
            "*": "deny",
          }),
          user,
        ),
        prompt: PROMPT_TITLE,
      },
      summary: {
        name: "summary",
        mode: "primary",
        options: {},
        native: true,
        hidden: true,
        permission: PermissionNext.merge(
          defaults,
          PermissionNext.fromConfig({
            "*": "deny",
          }),
          user,
        ),
        prompt: PROMPT_SUMMARY,
      },
    }

    for (const [key, value] of Object.entries(cfg.agent ?? {})) {
      if (value.disable) {
        delete result[key]
        continue
      }
      let item = result[key]
      if (!item)
        item = result[key] = {
          name: key,
          mode: "all",
          permission: PermissionNext.merge(defaults, user),
          options: {},
          native: false,
        }
      if (value.model) item.model = Provider.parseModel(value.model)
      item.prompt = value.prompt ?? item.prompt
      item.description = value.description ?? item.description
      item.temperature = value.temperature ?? item.temperature
      item.topP = value.top_p ?? item.topP
      item.mode = value.mode ?? item.mode
      item.color = value.color ?? item.color
      item.hidden = value.hidden ?? item.hidden
      item.name = value.name ?? item.name
      item.steps = value.steps ?? item.steps
      item.options = mergeDeep(item.options, value.options ?? {})
      item.permission = PermissionNext.merge(item.permission, PermissionNext.fromConfig(value.permission ?? {}))
    }
    return result
  })

  export async function get(agent: string) {
    return state().then((x) => x[agent])
  }

  export async function list() {
    const cfg = await Config.get()
    return pipe(
      await state(),
      values(),
      sortBy([(x) => (cfg.default_agent ? x.name === cfg.default_agent : x.name === "build"), "desc"]),
    )
  }

  export async function defaultAgent() {
    return state().then((x) => Object.keys(x)[0])
  }

  export async function generate(input: { description: string; model?: { providerID: string; modelID: string } }) {
    const cfg = await Config.get()
    const defaultModel = input.model ?? (await Provider.defaultModel())
    const model = await Provider.getModel(defaultModel.providerID, defaultModel.modelID)
    const language = await Provider.getLanguage(model)
    const system = SystemPrompt.header(defaultModel.providerID)
    system.push(PROMPT_GENERATE)
    const existing = await list()
    const result = await generateObject({
      experimental_telemetry: {
        isEnabled: cfg.experimental?.openTelemetry,
        metadata: {
          userId: cfg.username ?? "unknown",
        },
      },
      temperature: 0.3,
      messages: [
        ...system.map(
          (item): ModelMessage => ({
            role: "system",
            content: item,
          }),
        ),
        {
          role: "user",
          content: `Create an agent configuration based on this request: \"${input.description}\".\n\nIMPORTANT: The following identifiers already exist and must NOT be used: ${existing.map((i) => i.name).join(", ")}\n  Return ONLY the JSON object, no other text, do not wrap in backticks`,
        },
      ],
      model: language,
      schema: z.object({
        identifier: z.string(),
        whenToUse: z.string(),
        systemPrompt: z.string(),
      }),
    })
    return result.object
  }
}
