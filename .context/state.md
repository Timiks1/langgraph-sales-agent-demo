# Project State

## Current Status

- Monorepo: `agent/` (core + shared + api), `web/` (Vite + React), `packages/` (agents, supabase, utils)
- Sales agent restructured to mirror the `agent copy/` template exactly: graph assembly + `generateAgentResponse` + `render` in `agent/core/src/index.ts`, local snake_case `state.ts`, `load_history` graph node, agents export `invokeBot({...})` directly, logic nodes (`transition`, `update_lead`) return sentinel AIMessages, DB via one-line helpers in `shared/db.ts`
- Stages greeting → qualification → closing; routing reads `transition` sentinel structured_output; cross-turn data (greeting_data/qualification_data/closing_data) persisted by the API layer from `generateAgentResponse`'s return value
- DB: Supabase (`packages/supabase`), migration `001_initial_schema.sql` applied manually via SQL Editor — migrations are never applied automatically

## Recent Changes (2026-08-04)

- All Russian text translated to English (schemas, prompts, UI strings, docs)
- Prompts rewritten in declarative style per `agent/core/CLAUDE.md` prompt guidelines (no strong words, ≤5 examples)
- Code style aligned with root CLAUDE.md: destructuring without redundant type casts, quick-fail philosophy
- `packages/agents` (@repo/agents) integrated: agent/core now uses `invokeBot` (via `createAgentNode` wrapper), `getStructuredOutput`, `prepareState`; local `call-agent.ts` deleted; messages reducer changed from replace to concat; `CLASSIFIER_NAMES` set to ['transition', 'update-lead']

## Known Notes

- `@repo/agents` was adapted to this repo's build: `.js` import extensions (NodeNext), composite tsconfig extending tsconfig.base.json, exports pointing to dist, `@repo/typescript-config` devDep dropped
- Agents send real message history to the LLM now (not a markdown table in the system prompt); variables are named blocks appended to the system prompt
- Custom `parse` in `agent/core/src/utils/create-agent-node.ts`: reply text comes from `parsed.response` because raw content is empty for tool-call structured output
