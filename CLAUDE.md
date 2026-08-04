# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

### Primary rule
You should start every message directly with "Tim", otherwise i will consider your context window overloaded 

## Project Overview

Template for quickly assembling AI agents: LangGraph agent + Hono API + local SQLite + Vite/React frontend. Monorepo on pnpm workspaces + Turborepo, everything lives in `setup/`.

## Structure

```
setup/
├── agent/                     LangGraph agent graph
│   ├── src/index.ts             graph assembly, generateAgentResponse, render (mermaid)
│   ├── src/state.ts             StateAnnotation (identity, user_message, messages)
│   ├── src/agents/example/      agent: index.ts (name, AgentConfig with model), prompt.ts (prompt)
│   └── src/shared/nodes/        graph nodes (load_history — chat history from DB)
├── messaging/                 HTTP API (Hono, port 7800)
│   ├── src/index.ts             routes: /messages, /chats, /graphs, /health
│   ├── src/messaging/           handle-message: save user msg → agent → save responses
│   └── .env.local               OPENAI_API_KEY, LANGSMITH_* (tracing, optional)
├── web/                       frontend template (Vite + React, port 5173)
│   └── vite.config.ts           proxy /messages, /chats, /graphs, /health → :7800
├── packages/
│   ├── agents/  (@repo/agents)  invokeBot (OpenAI), message utils; LangSmith tracing via env
│   ├── db/      (@repo/db)      SQLite (better-sqlite3): saveMessage, getChatHistory, listChats
│   ├── mcp/     (@repo/mcp)     MCP server client: listMcpTools(), callMcpTool(name, args)
│   └── typescript-config/       shared tsconfig (base.json, node.json)
└── haelsi-ai-interview-mcp-main/  fake clinic MCP server (Laravel in Docker, port 8000; not part of the pnpm workspace)
```

MCP server: address and token live in `messaging/.env.local` (`MCP_URL`, `MCP_TOKEN`). Start: `docker compose up -d --wait` from its folder. Reseed the data: `docker compose exec -T php php artisan migrate:fresh --seed --force`.

## Development Commands

Run from `setup/`:

- `pnpm dev` — all dev servers (API + frontend)
- `pnpm dev --filter=messaging` / `--filter=web` — individually
- `pnpm check-types` — typecheck all packages (turbo); `--filter=<pkg>` for one
- `pnpm lint` — biome
- `pnpm format` — prettier
- `pnpm build` — build all packages

## Key Architecture Decisions

- **Messages are stored in a local SQLite file** (`messaging/data/app.db`, path via `DB_PATH`). The schema is created automatically (`CREATE TABLE IF NOT EXISTS`); there are no migrations.
- **Agent-specific rules** (graph patterns, logic nodes, prompts, model config) live in `setup/agent/CLAUDE.md`.

## Code Style & Conventions

### Naming Conventions

- **Server/DB variables**: `snake_case` (e.g., `chat_id`, `user_message`)
- **Functions/methods**: `camelCase` (e.g., `getChatHistory`)
- **Types/classes**: `PascalCase` (e.g., `AgentConfig`)
- **Constants**: `SCREAMING_SNAKE_CASE` (e.g., `MAX_RETRIES`)

### Required Patterns

- Always use object destructuring with shorthand syntax
- Template literals for string concatenation
- One empty line before return statements
- Use `['value1', 'value2'].includes(variable)` for multiple equality checks
- **Functional programming approach** - avoid `let` and `for` loops, use `const`, `map()`, `filter()`, `reduce()`, `flatMap()`
- **No unnecessary typing** - do not write out types when they are not required; `any` is a perfectly fine option. E.g. the result of `getStructuredOutput(...)` is destructured as is — no `as { action: 'add' | 'clarify'; service_id: number | null }` casts on top of it
- **Dates - always via dayjs** - no raw `new Date()` arithmetic, manual ISO-string slicing, or other date libraries; parsing, formatting, and math go through `dayjs`
- **Quick fail philosophy** - no `try/catch` or error handling, let invalid data break the application immediately. Every time you add a null check, a default value, optional chaining (`?.`), or a fallback (`??`), there must be a real case where the value can legitimately be absent and the program should keep working. If no such case exists — don't guard, let it crash: a crash points at the bug, a silent fallback hides it

Always use Context7 MCP when I need library/API documentation, code generation, setup or configuration steps without me having to explicitly ask.

# Context Management

## State Files

This project uses external state files to survive compaction and session changes.
Before starting any task, read all existing state files located in .context/ folder. If they don't exist, create them.

| File           | Purpose                                           |
| -------------- | ------------------------------------------------- |
| `PLAN.md`      | Current phases, milestones, active phase marker   |
| `TODO.md`      | Actionable steps with checkboxes                  |
| `DECISIONS.md` | Accepted constraints, rejected paths with reasons |
| `EVIDENCE.md`  | Verified facts, findings + links to full logs     |
| `logs/`        | Raw command outputs, test results, stack traces   |

## Workflow Rules

1. **Never treat chat as source of truth.** Plan, decisions, and verified findings must live in state files.
2. **Update state files after each completed step.** Mark TODO items, add evidence, log rejected paths.
3. **Do not paste raw logs into chat.** Redirect output to `logs/`, read last 80 lines, return 5-8 line summary + file path.
4. **JIT retrieval only.** Do not read the entire repo. Search first → open max 5 files → max ~200 lines per file → summarize → then decide what to read next.
5. **Isolate heavy research.** Long log analysis, large code review, root cause investigation — use a subagent or a separate context. Return only: root cause + evidence + next step.
6. **Between unrelated tasks — new session or /clear.**

## Response Format

After each step, return only:

- What was done
- What was learned
- What is next

## Compact Instructions

When context is compacted, preserve:

- Current phase from `PLAN.md`
- Active items from `TODO.md`
- Key decisions from `DECISIONS.md`
- Latest verified findings from `EVIDENCE.md`

## Re-inject After Compaction

After `/compact` or session resume, re-read all state files before taking any action.
