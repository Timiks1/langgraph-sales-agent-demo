# CLAUDE.md — agent

Rules for the LangGraph agent package. General code style and project-wide rules live in the root CLAUDE.md.

## Architecture Rules

- **Prompts and the model are stored locally** in the agent's folder (`prompt.ts` — prompt text, `index.ts` — `AgentConfig` with the model). LangSmith is used only for call tracing (enabled purely via `LANGSMITH_*` env vars, no code); prompts are never read from it.
- **LLM calls go directly to OpenAI** (`OPENAI_API_KEY` from env) via `invokeBot` in `@repo/agents`.
- **Agents never call tools.** An agent (LLM node) returns structured output inside its graph message (`additional_kwargs.structured_output`, via the `schema` param of `invokeBot` — see `agents/example/schema.json` for a single-value + array example), and all actions on that output — checking free slots, adding a service to an order, calling MCP tools, etc. — happen inside logic nodes further down the graph.
- **Logic nodes**: plain-code nodes, no LLM — see `agents/example_logic/`. A logic node reads previous outputs with `getStructuredOutput(name, messages)`, does the work, and returns an `AIMessage` with empty `content` and its result in `additional_kwargs.structured_output`. Add the node's name to `CLASSIFIER_NAMES` in `@repo/agents/utils/agents.ts` so its sentinel message is excluded from the LLM conversation.
- **Parallel nodes**: when nodes are independent of each other (e.g. each loads its own data), they run in parallel via `Send` fan-out instead of a sequential chain:

  ```ts
  const fanOut = (state: State) => [new Send('load_services', state), new Send('load_cart', state)]

  .addConditionalEdges('load_history', fanOut, ['load_services', 'load_cart'])
  ```

  Downstream nodes that need all results are joined by an edge from each parallel branch.
- **New agent**: copy `agents/example/` under a new name, change `prompt.ts` and the model config, add a node and edges to the graph in `src/index.ts`.
- **History deduplication**: the user's message is saved before the agent is invoked, its id is passed as `messageId`, and the `load_history` node excludes it from the query and appends a fresh `HumanMessage`.

## Prompt Guidelines

- When changing a prompt, always change as little as possible to get the correct result. Avoid strong words like "critical" that can pull attention away from other instructions
- All prompts must be written in a declarative style focused on what the result should be, without imperative instructions
- A prompt must contain no more than 5 examples
