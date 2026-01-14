# 🤖 LangGraph Sales Agent Demo

> Production-grade AI Sales Agent with LangGraph orchestration, functional programming, and type-safe architecture

[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue?logo=typescript)](https://www.typescriptlang.org/)
[![LangGraph](https://img.shields.io/badge/LangGraph-0.2.45-green?logo=langchain)](https://langchain.com/langgraph)
[![Node.js](https://img.shields.io/badge/Node.js-20+-339933?logo=node.js)](https://nodejs.org/)
[![pnpm](https://img.shields.io/badge/pnpm-9+-F69220?logo=pnpm)](https://pnpm.io/)

## 🎯 Overview

A sophisticated sales conversation agent demonstrating modern AI architecture patterns, functional programming principles, and production-ready code organization. Built as a portfolio piece showcasing advanced TypeScript, state machine orchestration, and clean architecture.

### **Key Highlights**

- 🎭 **Multi-Agent Orchestration** with LangGraph StateGraph
- 🔄 **Functional Programming** - pure functions, immutability, quick-fail error handling
- 🛡️ **Type Safety** - strict TypeScript with comprehensive type coverage
- 🏗️ **Clean Architecture** - monorepo structure with clear separation of concerns
- 📊 **State Management** - LangGraph annotations with custom reducers
- 💾 **Persistence Layer** - Supabase with functional repositories
- 🎨 **Modern UI** - React + Vite with real-time chat interface

---

## 🏛️ Architecture

### **System Flow**

```mermaid
graph TB
    User[👤 User] --> WebUI[🖥️ Web Chat UI<br/>React + Vite]
    WebUI -->|REST API| API[⚡ Express API Server]
    API --> Service[🎯 Agent Service]
    Service --> Graph[🔄 LangGraph StateGraph]
    Service --> DB[(🗄️ Supabase PostgreSQL)]

    Graph --> Greeting[👋 Greeting Agent<br/>Product Discovery]
    Graph --> Qualification[📋 Qualification Agent<br/>Slot-based Data Collection]
    Graph --> Closing[🤝 Closing Agent<br/>Deal Negotiation]
    Graph --> Transition[⚙️ Transition Node<br/>Stage Router]
    Graph --> UpdateLead[💾 Update Lead Node<br/>DB Sync]

    Greeting -->|Complete| Transition
    Qualification -->|Complete| UpdateLead
    UpdateLead --> Transition
    Closing -->|Complete| Transition
    Transition -->|Next Stage| Qualification
    Transition -->|Next Stage| Closing
    Transition -->|Deal Closed| End([✅ End])

    Greeting & Qualification & Closing -.->|OpenAI API| LLM[🧠 GPT-4o]

    style Greeting fill:#e3f2fd
    style Qualification fill:#fff3e0
    style Closing fill:#f1f8e9
    style Transition fill:#fce4ec
    style UpdateLead fill:#f3e5f5
    style Graph fill:#fff9c4
```

### **State Machine**

```mermaid
stateDiagram-v2
    [*] --> greeting: User starts conversation

    greeting --> greeting: Continue discovery
    greeting --> qualification: Product selected

    qualification --> qualification: Collect slots (name, phone)
    qualification --> closing: All slots collected

    closing --> closing: Handle objections
    closing --> completed: Customer confirms order

    completed --> [*]

    note right of greeting
        🎯 Identify product interest
        ✅ Set isComplete when product known
    end note

    note right of qualification
        📝 Collect: name, phone
        🔄 Slot-based approach
        ✅ Set isComplete when all slots filled
    end note

    note right of closing
        💰 Summarize order
        🛡️ Handle objections
        ✅ Set dealClosed on confirmation
    end note
```

---

## 🚀 Quick Start

### **Prerequisites**

```bash
Node.js >= 20.0.0
pnpm >= 9.0.0
```

### **Installation**

```bash
# Clone repository
git clone https://github.com/yourusername/langgraph-sales-agent-demo.git
cd langgraph-sales-agent-demo

# Install dependencies
pnpm install

# Setup environment
cp .env.example .env
# Edit .env with your OpenAI and Supabase credentials
```

### **Environment Variables**

```bash
# OpenAI
OPENAI_API_KEY=sk-...

# Supabase
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_ANON_KEY=eyJ...

# Server
PORT=3001
```

### **Database Setup**

Run migrations in your Supabase SQL Editor:

```sql
-- See packages/supabase/migrations/
-- Apply in order: 001, 002, 003...
```

### **Run Application**

```bash
# Development (runs both API and web)
pnpm dev

# Or run separately
pnpm dev:agent  # API on :3001
pnpm dev:web    # UI on :5173

# Production build
pnpm build
pnpm start:agent
```

Visit **http://localhost:5173** 🎉

---

## 📦 Project Structure

```
langgraph-sales-agent-demo/
├── packages/
│   ├── supabase/              # 🗄️ Database layer
│   │   ├── repositories/      # Functional repositories (Result pattern)
│   │   ├── types/             # Generated DB types
│   │   └── migrations/        # SQL migrations
│   │
│   └── utils/                 # 🛠️ Shared utilities
│       ├── agent-utils.ts     # prepareState, omitEmpty, getStructuredOutput
│       ├── functional.ts      # pipe, compose
│       ├── result.ts          # Result<T, E> type
│       └── validation.ts      # Zod schemas
│
├── agent/
│   ├── shared/                # 🎯 Shared agent code
│   │   └── types/
│   │       ├── state.ts       # AgentState, StateAnnotation
│   │       └── index.ts
│   │
│   ├── core/                  # 🤖 Agent logic
│   │   ├── agents/
│   │   │   ├── greeting/      # 👋 Product discovery agent
│   │   │   ├── qualification/ # 📋 Data collection agent (slots)
│   │   │   ├── closing/       # 🤝 Deal closing agent
│   │   │   ├── transition/    # ⚙️ Non-LLM stage router
│   │   │   └── update-lead/   # 💾 Non-LLM DB sync
│   │   │
│   │   ├── graph/
│   │   │   └── sales-graph.ts # 🔄 LangGraph StateGraph definition
│   │   │
│   │   ├── config/
│   │   │   └── slots.ts       # 📝 Configurable slot definitions
│   │   │
│   │   └── utils/
│   │       ├── invoke-bot.ts         # 🧠 LLM invocation wrapper
│   │       └── create-logic-node.ts  # ⚙️ Non-LLM node factory
│   │
│   └── api/                   # ⚡ REST API
│       ├── routes/
│       │   └── chat.ts        # Chat endpoints
│       ├── services/
│       │   └── agent-service.ts  # Business logic
│       └── utils/
│           └── async-handler.ts  # Express async wrapper
│
└── web/                       # 🖥️ Frontend
    ├── src/
    │   ├── components/
    │   │   ├── Chat.tsx       # Chat interface
    │   │   └── LeadInfo.tsx   # Lead display
    │   ├── api/
    │   │   └── client.ts      # API client
    │   └── App.tsx            # Main app
    └── vite.config.ts
```

---

## 💡 Key Features & Design Patterns

### **1. Functional Programming**

```typescript
// ✅ Pure functions, no mutations
const leadData = slots.reduce<Record<string, string>>((acc, slot) => {
  const slotDef = QUALIFICATION_SLOTS.find((s) => s.name === slot.name)!;
  acc[slotDef.leadField!] = slot.value;
  return acc;
}, {});

// ✅ Quick-fail error handling (no try-catch)
const db = unwrap(createSupabaseClientFromEnv()); // Throws if fails
const lead = unwrap(await leadRepo.create(data)); // Throws if fails

// ✅ Immutable state updates
return prepareState({
  messages: [...state.messages, newMessage],
  metadata: { ...state.metadata, lastAgent: name },
});
```

### **2. Type Safety**

```typescript
// Strict TypeScript with StateAnnotation
export const StateAnnotation = Annotation.Root({
  conversationId: Annotation<string>,
  stage: Annotation<'greeting' | 'qualification' | 'closing' | 'completed'>,
  messages: Annotation<BaseMessage[]>({
    reducer: (current, update) => update ?? current,
    default: () => [],
  }),
  metadata: Annotation<Record<string, unknown>>({
    reducer: (current, update) => ({ ...current, ...update }),
    default: () => ({}),
  }),
});

export type State = typeof StateAnnotation.State;
```

### **3. Fluent LangGraph API**

```typescript
const graph = new StateGraph(StateAnnotation)
  .addNode('greeting', greeting)
  .addNode('qualification', qualification)
  .addNode('closing', closing)
  .addNode('update_lead', updateLead)
  .addNode('transition', transition)

  .addConditionalEdges(START, routeFromStart, ['greeting', 'qualification', 'closing'])
  .addConditionalEdges('greeting', routeAfterAgent, ['update_lead', 'transition'])
  .addConditionalEdges('qualification', routeAfterAgent, ['update_lead', 'transition'])
  .addConditionalEdges('closing', routeAfterAgent, ['update_lead', 'transition'])

  .addEdge('update_lead', 'transition')

  .addConditionalEdges('transition', routeAfterTransition, {
    qualification: 'qualification',
    closing: 'closing',
    __end__: END,
  });

return graph.compile();
```

### **4. Slot-Based Qualification**

```typescript
// Configurable slots
export const QUALIFICATION_SLOTS: SlotDefinition[] = [
  {
    name: 'name',
    description: 'Customer name',
    required: true,
    leadField: 'contact_name',
  },
  {
    name: 'phone',
    description: 'Customer phone number',
    required: true,
    leadField: 'phone',
  },
];

// Dynamic slot collection in agent
const collectedSlots = slots.reduce<Record<string, string>>((acc, slot) => {
  acc[slot.name] = slot.value;
  return acc;
}, {});
```

### **5. Non-LLM Logic Nodes**

```typescript
// Unified interface for LLM and non-LLM nodes
export const createLogicNode = ({ name, handler }: CreateLogicNodeParams) => {
  return async (state: AgentState): Promise<Partial<AgentState>> => {
    console.log(`\n⚙️ [${name}] Running logic node...`);
    return await handler(state);
  };
};

// Usage
export default createLogicNode({
  name: 'transition',
  handler: transitionHandler,
});
```

---

## 🎨 Tech Stack

| Layer               | Technology            | Purpose                   |
| ------------------- | --------------------- | ------------------------- |
| **Runtime**         | Node.js 20+           | JavaScript runtime        |
| **Language**        | TypeScript 5.7        | Type-safe development     |
| **AI Framework**    | LangChain + LangGraph | Multi-agent orchestration |
| **LLM**             | OpenAI GPT-4o         | Language model            |
| **Database**        | Supabase (PostgreSQL) | Data persistence          |
| **Backend**         | Express.js            | REST API server           |
| **Frontend**        | React 18 + Vite       | User interface            |
| **Package Manager** | pnpm (workspaces)     | Monorepo management       |
| **Validation**      | Zod                   | Runtime type checking     |

---

## 📚 Architecture Principles

### **Quick-Fail Error Handling**

No `try-catch` blocks for technical errors. Only business scenarios are handled:

```typescript
// ❌ Before
try {
  const result = await db.query();
  if (!result) throw new Error('No result');
} catch (error) {
  console.error(error);
  return null;
}

// ✅ After
const result = unwrap(await db.query()); // Throws if fails - that's correct!
```

### **Functional Composition**

All utilities use pure functions and composition:

```typescript
// Prepare state (removes undefined values)
export function prepareState<T>(state: T): T {
  return Object.entries(state).reduce<Record<string, unknown>>((acc, [key, value]) => {
    if (value !== undefined) acc[key] = value;
    return acc;
  }, {}) as T;
}

// Get structured output from messages
export const getStructuredOutput = (messages: BaseMessage[], agentName: string) => {
  const lastMessage = messages
    .filter((m) => m._getType() === 'ai' && m.name === agentName)
    .at(-1) as AIMessage | undefined;

  return lastMessage?.additional_kwargs?.structured_output;
};
```

### **Immutable State Updates**

All state updates are immutable using reducers:

```typescript
metadata: Annotation<Record<string, unknown>>({
  reducer: (current, update) => ({ ...current, ...update }),
  default: () => ({}),
});
```

---

## 🧪 Code Examples

### **Agent Definition**

```typescript
// agents/greeting/index.ts
import { invokeBot } from '../../utils/invoke-bot.js';
import { prompt } from './prompt.js';
import { variables, serializer } from './prompt.js';
import schema from './schema.json' with { type: 'json' };

export const name = 'greeting';
export const temperature = 0.7;
export const model = 'gpt-4o-mini';

export default invokeBot({
  name,
  prompt,
  schema,
  variables,
  serializer,
  temperature,
  model,
});
```

### **Functional Repository**

```typescript
export const createLeadRepository = (client: SupabaseClient<Database>) => ({
  create: async (data: Partial<Tables<'leads'>>) => {
    const { data: lead, error } = await client.from('leads').insert(data).select().single();

    return error ? failure(error) : success(lead);
  },

  update: async (id: string, data: Partial<Tables<'leads'>>) => {
    const { data: lead, error } = await client
      .from('leads')
      .update(data)
      .eq('id', id)
      .select()
      .single();

    return error ? failure(error) : success(lead);
  },
});
```

---

## 📊 Database Schema

```sql
-- conversations: Store conversation state
CREATE TABLE conversations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id TEXT NOT NULL,
  stage TEXT NOT NULL CHECK (stage IN ('greeting', 'qualification', 'closing', 'completed')),
  greeting_data JSONB DEFAULT '{}',
  qualification_data JSONB DEFAULT '{}',
  closing_data JSONB DEFAULT '{}',
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- messages: Conversation history
CREATE TABLE messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  conversation_id UUID REFERENCES conversations(id),
  role TEXT NOT NULL CHECK (role IN ('system', 'user', 'assistant')),
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- leads: Customer information
CREATE TABLE leads (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  conversation_id UUID REFERENCES conversations(id),
  contact_name TEXT,
  phone TEXT,
  status TEXT DEFAULT 'open',
  score INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- deals: Order information
CREATE TABLE deals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  lead_id UUID REFERENCES leads(id),
  status TEXT DEFAULT 'new',
  order_data JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

---

## 🔧 Development

```bash
# Type checking (all packages)
pnpm type-check

# Build all packages
pnpm -r build

# Clean build artifacts
rm -rf **/dist **/node_modules

# Format code
pnpm format
```

---

## 🎯 Portfolio Highlights

### **What Makes This Special?**

1. **Production-Grade Architecture**
   - Monorepo with clean separation of concerns
   - Type-safe throughout entire stack
   - Functional programming principles
   - Quick-fail error handling

2. **Modern AI Patterns**
   - LangGraph state machine orchestration
   - Multi-agent conversation flow
   - Structured LLM outputs
   - Slot-based data collection

3. **Clean Code**
   - No `let` variables (functional style)
   - No `for` loops (use `.map()`, `.reduce()`, `.filter()`)
   - No `try-catch` for technical errors (quick-fail)
   - Immutable state updates

4. **Developer Experience**
   - Type-safe API with full IntelliSense
   - Hot reload for development
   - Clear error messages
   - Comprehensive documentation

---

## 📄 License

MIT © [Your Name]

---

## 🤝 Connect

- **GitHub**: [yourusername](https://github.com/yourusername)
- **LinkedIn**: [yourprofile](https://linkedin.com/in/yourprofile)
- **Email**: your.email@example.com

---

**Built with** ❤️ **using LangGraph, TypeScript, and functional programming principles**
