# V8 Agent Architecture Pattern

Правило для создания LangGraph-based multi-agent conversation систем.

## Directory Structure

```
/agents/v{version}/
├── src/
│   ├── agents/              # Standalone agent functions
│   ├── graphs/              # Specialized subgraphs
│   │   └── {graph_name}/
│   │       ├── index.ts     # Main graph definition
│   │       ├── graphs/      # Nested subgraphs (if needed)
│   │       └── agents/      # Graph-specific agents
│   ├── shared/
│   │   ├── nodes/           # Reusable node implementations
│   │   └── subgraphs/       # Reusable subgraph components
│   ├── utils/               # Agent-specific utilities
│   ├── index.ts             # Main entry point
│   ├── execute.ts           # Node execution logic
│   ├── state.ts             # State definition
│   └── memory.ts            # Checkpointing configuration
├── package.json
├── tsconfig.json
└── eslint.config.js
```

## Configuration Files

### package.json

```json
{
  "name": "agent-v{version}",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "scripts": {
    "lint": "eslint . --max-warnings 0",
    "check-types": "tsc --noEmit",
    "format": "prettier --write ."
  },
  "exports": {
    ".": "./src/index.ts"
  },
  "peerDependencies": {
    "@langchain/community": "^0.3.15",
    "@langchain/core": "^0.3.40",
    "@langchain/langgraph": "0.2.45",
    "@langchain/langgraph-checkpoint-postgres": "0.0.3",
    "@langchain/openai": "^0.3.13",
    "@repo/agents": "workspace:*",
    "@repo/common": "workspace:*",
    "@repo/data": "workspace:*",
    "@repo/domains": "workspace:*",
    "@repo/supabase": "workspace:*",
    "@supabase/supabase-js": "^2.45.6",
    "ajv": "^8.17.1",
    "dayjs": "^1.11.13",
    "deepmerge-ts": "7.1.3",
    "langchain": "^0.3.5",
    "langfuse-langchain": "^3.31.3",
    "langsmith": "^0.3.75",
    "lodash": "^4.17.21",
    "openai": "4.70.2",
    "pg": "^8.12.0",
    "tablemark": "3.1.0",
    "zod": "^3.23.8"
  },
  "dependencies": {
    "libphonenumber-js": "^1.11.14",
    "tinyld": "^1.3.4",
    "uuid": "^11.0.3"
  },
  "devDependencies": {
    "@repo/eslint-config": "workspace:*",
    "@repo/typescript-config": "workspace:*",
    "@types/lodash": "4.17.13",
    "@types/node": "^20",
    "typescript": "5.7.2"
  }
}
```

### tsconfig.json

```json
{
  "extends": "@repo/typescript-config/node.json",
  "include": ["src"],
  "exclude": ["node_modules", "dist"],
  "compilerOptions": {
    "rootDir": "src"
  }
}
```

### eslint.config.js

```javascript
import { config } from '@repo/eslint-config/node'

export default [
  ...config,
  {
    ignores: ['export_dataset.mjs'],
  },
]
```

## State Management

Define state using LangGraph's `Annotation` system:

```typescript
export const StateAnnotation = Annotation.Root({
  // Entity IDs
  lead_id: Annotation<string | null>,

  // Database entities
  lead: Annotation<Tables<'leads'> | null>,
  project: Annotation<Tables<'projects'> | null>,
  deals: Annotation<Tables<'deals'>[]>({
    reducer: (x, y) => y ?? x,
    default: () => [],
  }),

  // Conversation
  messages: Annotation<AIMessage[]>({
    reducer: (x, y) => {
      const combined = [...x, ...y]
      const unique = combined.filter(
        (msg, index, self) => self.findIndex(m => m.id === msg.id) === index
      )

      return unique
    },
    default: () => [],
  }),

  // Processing item
  item: Annotation<any>,

  // Control flags
  should_response: Annotation<boolean>,
})

export type State = typeof StateAnnotation.State
```

State design principles:
- Use `Annotation<Type>` for simple fields with replace semantics
- Define custom reducers for arrays that need deduplication
- Provide `default` functions for arrays and complex types
- Keep database entities flat and denormalized
- Use `item` for current processing context in parallel branches

## Agent Implementation Pattern

Each agent follows this structure:

```typescript
// agents/extract_lead/index.ts
import { ChatPromptTemplate } from '@langchain/core/prompts'
import { invokeBot } from '@repo/agents'
import type { State } from '../../state'
import { schema } from './schema'

export const name = 'extract_lead'
export const temperature = 0
export const model = 'gpt-4.1-mini'

export const prompt = ChatPromptTemplate.fromMessages([
  [
    'system',
    `Extract structured information from the user's message.

Context:
{context}

Output the extracted data in the specified JSON format.`,
  ],
  ['placeholder', '{messages}'],
])

export const variables = (state: State) => ({
  context: jsonToMdTable(state.lead),
  messages: filterMessages(state.messages, ['user', 'human']),
})

export const parse = (state: State) => {
  const output = getStructuredOutput(state.messages, name)

  return {
    lead_field_1: output?.field_1,
    lead_field_2: output?.field_2,
  }
}

export default invokeBot({
  prompt,
  schema,
  name,
  temperature,
  variables,
  model,
  parse,
})
```

Agent component responsibilities:
- `name` - Unique identifier for the agent
- `temperature` - 0 for extraction/classification, 0.7 for generation
- `model` - gpt-4.1-mini for structured tasks, gpt-4.1 for creative tasks
- `prompt` - ChatPromptTemplate with system instructions
- `schema` - JSON schema for structured output validation
- `variables` - State → prompt variables transformation
- `parse` - Structured output → state updates transformation

## Schema Definition Pattern

```typescript
// agents/extract_lead/schema.ts
export const schema = {
  type: 'object',
  properties: {
    field_1: {
      type: 'string',
      description: 'The first field to extract',
    },
    field_2: {
      type: ['string', 'null'],
      description: 'The second field, nullable',
    },
    items: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          value: { type: 'number' },
        },
        required: ['id', 'value'],
      },
    },
  },
  required: ['field_1'],
  additionalProperties: false,
}
```

Schema principles:
- Use JSON Schema format (not Zod)
- Include detailed descriptions for each field
- Mark optional fields with `type: ['string', 'null']`
- Set `additionalProperties: false` to prevent hallucinated fields
- Use `required` array for mandatory fields

## Graph Implementation Pattern

### Simple Graph

```typescript
// graphs/qualification/index.ts
import { StateGraph, END } from '@langchain/langgraph'
import type { State } from '../../state'
import qualification from './agents/qualification'

export const qualificationGraph = new StateGraph(StateAnnotation)
  .addNode('qualification', qualification)
  .addEdge('__start__', 'qualification')
  .addEdge('qualification', END)
  .compile()
```

### Complex Graph with Routing

```typescript
// graphs/extract/index.ts
import { StateGraph, END, START } from '@langchain/langgraph'
import type { State } from '../../state'
import { statementsGraph } from './graphs/statements'
import extract from './agents/extract'
import extract_slot_filling from '../../agents/extract_slot_filling'

const sendToStatements = (state: State) => {
  const messages = filterMessages(state.messages, ['user', 'human'])

  return messages.map(message =>
    new Send('statements', { ...state, item: message })
  )
}

export const extractGraph = new StateGraph(StateAnnotation)
  .addNode('extract_slot_filling', extract_slot_filling)
  .addNode('statements', statementsGraph)
  .addNode('extract', extract)
  .addEdge(START, 'extract_slot_filling')
  .addConditionalEdges(START, sendToStatements)
  .addEdge('extract_slot_filling', 'extract')
  .addEdge('statements', 'extract')
  .addEdge('extract', END)
  .compile()
```

Graph patterns:
- Use `addNode(name, function)` for agent nodes
- Use `addNode(name, graph)` for nested subgraphs
- Use `addEdge(from, to)` for deterministic flow
- Use `addConditionalEdges(from, routingFunction)` for dynamic routing
- Use `Send` nodes for parallel processing of multiple items
- Return `new Send(nodeName, modifiedState)` from routing functions
- Nested graphs receive parent state and can modify it

### Conditional Routing Pattern

```typescript
const responsibilityRouter = (state: State) => {
  const canProcessDeals = state.agent_responsibilities.some(
    ({ name, can_process_logic }) => name === 'deals' && can_process_logic
  )

  if (!canProcessDeals) {
    return 'skip'
  }

  return 'process_deals'
}

graph
  .addConditionalEdges('check_responsibility', responsibilityRouter, {
    skip: 'next_node',
    process_deals: 'deals_node',
  })
```

Routing function principles:
- Return string matching edge map keys
- Access state for decision-making
- Keep routing logic simple and declarative
- Define all possible paths in edge map

## Parallel Processing Pattern

Use `Send` for processing multiple items independently:

```typescript
const sendToConsultant = (state: State) => {
  const questions = state.questions ?? []

  return questions.map(question =>
    new Send('consultant', { ...state, item: question })
  )
}

graph.addConditionalEdges('extract_questions', sendToConsultant)
```

Each Send creates independent execution branch with modified state. Results merge back via state reducers.

## Main Entry Point Pattern

```typescript
// index.ts
import { StateGraph, END, START } from '@langchain/langgraph'
import { StateAnnotation } from './state'
import { inMemoryCheckpointer } from './memory'
import { contextGraph } from './graphs/context'
import { extractGraph } from './graphs/extract'
import { responseGraph } from './graphs/response'

const mainGraph = new StateGraph(StateAnnotation)
  .addNode('fill_context', contextGraph)
  .addNode('extract', extractGraph)
  .addNode('response', responseGraph)
  .addEdge(START, 'fill_context')
  .addEdge('fill_context', 'extract')
  .addEdge('extract', 'response')
  .addEdge('response', END)
  .compile(inMemoryCheckpointer())

export const generateAgentMessage = async (payload: any) => {
  const threadId = conversationIdentity(payload)

  const result = await mainGraph.invoke(
    { lead_id: payload.lead_id },
    {
      configurable: { thread_id: threadId },
      recursionLimit: 200,
    }
  )

  return result
}
```

Entry point responsibilities:
- Compile main graph with checkpointer
- Extract thread_id for conversation continuity
- Set recursion limit for complex flows
- Return final state

## Memory and Checkpointing

```typescript
// memory.ts
import { MemorySaver } from '@langchain/langgraph'
import { PostgresSaver } from '@langchain/langgraph-checkpoint-postgres'

export const inMemoryCheckpointer = () => ({
  checkpointer: new MemorySaver(),
})

export const postgresCheckpointer = () => ({
  checkpointer: PostgresSaver.fromConnString(process.env.SUPABASE_TRANSACTION_URL),
})
```

Use in-memory for development, PostgreSQL for production. Checkpointing enables:
- Conversation state persistence
- Time-travel debugging
- State recovery after failures
- Human-in-the-loop workflows

## Integration with Shared Packages

### @repo/agents

```typescript
import {
  invokeBot,           // Standard LLM invocation
  prepareState,        // Normalize state after execution
  filterMessages,      // Filter by message type
  getStructuredOutput, // Extract structured data
  transformRawMessage, // DB message → LangChain format
  jsonToMdTable,       // JSON → markdown table
  renderSubgraph,      // Toggle execution/rendering
} from '@repo/agents'
```

### @repo/data

```typescript
import { update } from '@repo/data/deals'
import { getMany } from '@repo/data/offers'

// Direct database operations within agents
const deals = await getMany('deals', { lead_id })
```

### @repo/domains

```typescript
import { beautyOfferFiltersSchema } from '@repo/domains/beauty'

// Use domain schemas for extraction validation
export const schema = beautyOfferFiltersSchema
```

### @repo/supabase

```typescript
import type { Tables } from '@repo/supabase'

// Type-safe database types
type Lead = Tables<'leads'>
```

## Model Selection Guidelines

- **gpt-4.1-mini (temperature 0)** - Extraction, classification, structured output, slot filling, semantic analysis
- **gpt-4.1-mini (temperature 0.3)** - Routing decisions, validation, grading
- **gpt-4.1 (temperature 0.7)** - Response generation, creative content, conversation, presentations

Do not use function calling or tools. Use structured output with JSON schemas for all extraction tasks.

## Message Format

```typescript
import { AIMessage } from '@langchain/core/messages'
import { v4 as uuid } from 'uuid'

const message = new AIMessage({
  id: uuid(),
  name: 'agent_name',
  content: 'The response text',
  additional_kwargs: {
    structured_output: {
      field_1: 'value',
      field_2: 123,
    },
  },
})
```

All agent outputs stored as AIMessage with structured_output in additional_kwargs. Content field contains human-readable text.

## Observability

```typescript
import { Client } from 'langsmith'

const client = new Client({
  apiKey: process.env.LANGSMITH_API_KEY,
})

// Tracing happens automatically when LANGSMITH_API_KEY is set
```

LangSmith traces all agent invocations, state transitions, and graph execution. Use for debugging and performance analysis.

## Examples

### Simple Extraction Agent

```typescript
export const name = 'extract_name'
export const temperature = 0
export const model = 'gpt-4.1-mini'

export const prompt = ChatPromptTemplate.fromMessages([
  ['system', 'Extract the person name from the message.'],
  ['placeholder', '{messages}'],
])

export const variables = (state: State) => ({
  messages: filterMessages(state.messages, ['user', 'human']),
})

export const schema = {
  type: 'object',
  properties: {
    name: { type: 'string', description: 'The person name' },
  },
  required: ['name'],
}

export const parse = (state: State) => {
  const output = getStructuredOutput(state.messages, name)

  return { lead_name: output?.name }
}

export default invokeBot({ prompt, schema, name, temperature, variables, model, parse })
```

### Complex Graph with Nested Subgraphs

```typescript
const bookingGraph = new StateGraph(StateAnnotation)
  .addNode('extract_time', extract_time)
  .addNode('extract_preferences', extractPreferencesGraph)
  .addNode('find_slots', find_slots)
  .addNode('validate_slots', validate_slots)
  .addNode('book', book)
  .addEdge(START, 'extract_time')
  .addEdge('extract_time', 'extract_preferences')
  .addEdge('extract_preferences', 'find_slots')
  .addEdge('find_slots', 'validate_slots')
  .addConditionalEdges('validate_slots', (state) => {
    return state.valid_slots?.length > 0 ? 'book' : 'find_slots'
  })
  .addEdge('book', END)
  .compile()
```

### Parallel Processing with Send

```typescript
const processDeals = (state: State) => {
  return state.deals.map(deal =>
    new Send('process_deal', { ...state, item: deal })
  )
}

const dealsGraph = new StateGraph(StateAnnotation)
  .addNode('get_deals', get_deals)
  .addNode('process_deal', process_deal_agent)
  .addNode('aggregate', aggregate)
  .addEdge(START, 'get_deals')
  .addConditionalEdges('get_deals', processDeals)
  .addEdge('process_deal', 'aggregate')
  .addEdge('aggregate', END)
  .compile()
```
