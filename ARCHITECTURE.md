# 🏗️ Architecture Documentation

## Table of Contents

- [Overview](#overview)
- [Design Principles](#design-principles)
- [System Architecture](#system-architecture)
- [Data Flow](#data-flow)
- [State Management](#state-management)
- [Agent Orchestration](#agent-orchestration)
- [Error Handling](#error-handling)
- [Database Design](#database-design)

---

## Overview

This project demonstrates a production-grade AI sales agent using **LangGraph** for multi-agent orchestration, following **functional programming** principles and implementing **quick-fail** error handling.

### Core Technologies

- **LangGraph 0.2.45**: State machine orchestration
- **TypeScript 5.7**: Type-safe development
- **Node.js 20+**: Runtime environment
- **Supabase**: PostgreSQL database with REST API
- **React 18**: Frontend UI

---

## Design Principles

### 1. **Functional Programming**

All code follows functional programming principles:

- ✅ **Pure functions**: No side effects, predictable outputs
- ✅ **Immutability**: No mutations, always create new objects
- ✅ **No `let` variables**: Only `const`
- ✅ **No `for` loops**: Use `.map()`, `.reduce()`, `.filter()`
- ✅ **Composition**: Build complex behavior from simple functions

```typescript
// Example: Pure function with immutable state
const updateMetadata = (state: AgentState, key: string, value: unknown): AgentState => ({
  ...state,
  metadata: {
    ...state.metadata,
    [key]: value,
  },
});
```

### 2. **Quick-Fail Error Handling**

No `try-catch` blocks for technical errors. Only business scenarios are handled:

```typescript
// ❌ Avoid
try {
  const result = await db.query();
  if (!result) throw new Error('No result');
} catch (error) {
  console.error(error);
  return null;
}

// ✅ Prefer
const result = unwrap(await db.query()); // Throws immediately if fails
```

**Philosophy**: If an error shouldn't happen (database down, API key missing), let it crash loudly and fast. Only handle errors that are part of normal business flow (user not found, validation failure).

### 3. **Type Safety**

Strict TypeScript configuration with comprehensive type coverage:

```json
{
  "strict": true,
  "noImplicitAny": true,
  "strictNullChecks": true,
  "strictFunctionTypes": true,
  "noUnusedLocals": true,
  "noUnusedParameters": true
}
```

### 4. **Separation of Concerns**

Clear architectural layers:

```
Presentation Layer (React)
  ↓
API Layer (Express)
  ↓
Business Logic Layer (Agent Service)
  ↓
Domain Layer (LangGraph + Agents)
  ↓
Data Layer (Supabase Repositories)
```

---

## System Architecture

### Component Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                        Web Browser                           │
│  ┌───────────────────────────────────────────────────────┐  │
│  │  React Application (Port 5173)                        │  │
│  │  • Chat Component                                     │  │
│  │  • LeadInfo Component                                 │  │
│  │  • API Client                                         │  │
│  └───────────────────────────────────────────────────────┘  │
└──────────────────────────┬──────────────────────────────────┘
                           │ HTTP/REST
                           ↓
┌─────────────────────────────────────────────────────────────┐
│                    Express API Server (Port 3001)            │
│  ┌───────────────────────────────────────────────────────┐  │
│  │  Routes Layer                                         │  │
│  │  • /api/chat/message - Send message                   │  │
│  │  • /api/chat/history/:userId - Get history           │  │
│  │  • /api/chat/lead/:userId - Get lead data            │  │
│  │  • /api/chat/reset - Reset conversation              │  │
│  └───────────────────────────────────────────────────────┘  │
│  ┌───────────────────────────────────────────────────────┐  │
│  │  Services Layer                                       │  │
│  │  • Agent Service - Business logic orchestration      │  │
│  └───────────────────────────────────────────────────────┘  │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ↓
┌─────────────────────────────────────────────────────────────┐
│                    LangGraph State Machine                   │
│  ┌───────────────────────────────────────────────────────┐  │
│  │  LLM Agents (Nodes)                                   │  │
│  │  • greeting - Product discovery                       │  │
│  │  • qualification - Data collection (slots)            │  │
│  │  • closing - Deal closing                             │  │
│  └───────────────────────────────────────────────────────┘  │
│  ┌───────────────────────────────────────────────────────┐  │
│  │  Logic Nodes (Non-LLM)                                │  │
│  │  • transition - Stage routing logic                   │  │
│  │  • update_lead - Database sync                        │  │
│  └───────────────────────────────────────────────────────┘  │
└──────────────────────────┬──────────────────────────────────┘
                           │
          ┌────────────────┼────────────────┐
          │                │                │
          ↓                ↓                ↓
    ┌─────────┐     ┌──────────┐    ┌──────────┐
    │ OpenAI  │     │ Supabase │    │  Local   │
    │ GPT-4o  │     │   DB     │    │  State   │
    └─────────┘     └──────────┘    └──────────┘
```

---

## Data Flow

### 1. **User Message Flow**

```
User types message in UI
  ↓
React Chat Component sends POST /api/chat/message
  ↓
Express Router receives request
  ↓
AsyncHandler wraps execution (catches async errors)
  ↓
Agent Service.processMessage()
  ↓
┌─ Get or create conversation
│  ├─ Check for active conversation (DB)
│  ├─ If none: Create conversation, lead, deal
│  └─ If exists: Load conversation data
│
├─ Load conversation history (DB)
│
├─ Save user message (DB)
│
├─ Build AgentState
│  ├─ conversationId, userId, stage
│  ├─ messages (HumanMessage, AIMessage)
│  ├─ greetingData, qualificationData, closingData
│  └─ metadata (leadId, dealId, lastAgent)
│
├─ Invoke LangGraph
│  ├─ Route to current stage agent
│  │  ├─ Agent builds prompt with history
│  │  ├─ Invokes OpenAI with structured output schema
│  │  ├─ Returns AIMessage with structured_output
│  │  └─ Updates state.messages
│  │
│  ├─ Route to update_lead (if qualification)
│  │  ├─ Extract collectedSlots from messages
│  │  ├─ Map slots to lead fields
│  │  └─ Update lead in DB
│  │
│  ├─ Route to transition
│  │  ├─ Get lastAgent from metadata
│  │  ├─ Get structured output from messages
│  │  ├─ Check isComplete / dealClosed
│  │  ├─ Update stage-specific data (greetingData, etc.)
│  │  └─ Set nextAction and new stage if complete
│  │
│  └─ Route to next stage agent or END
│
├─ Extract assistant response from state.messages
│
├─ Save assistant message (DB)
│
├─ Update conversation state (DB)
│
└─ Update deal status and order_data (DB)
  ↓
Return response to client
  ↓
React UI displays assistant message
```

### 2. **State Updates Flow**

```typescript
// Immutable state updates through LangGraph reducers
StateAnnotation = Annotation.Root({
  messages: Annotation<BaseMessage[]>({
    reducer: (current, update) => update ?? current, // Replace
    default: () => [],
  }),
  metadata: Annotation<Record<string, unknown>>({
    reducer: (current, update) => ({ ...current, ...update }), // Merge
    default: () => ({}),
  }),
  greetingData: Annotation<Record<string, unknown>>({
    reducer: (current, update) => ({ ...current, ...update }), // Merge
    default: () => ({}),
  }),
});
```

---

## State Management

### AgentState Structure

```typescript
interface AgentState {
  conversationId: string; // Unique conversation ID
  userId: string; // User identifier
  stage: SalesStage; // Current stage
  messages: BaseMessage[]; // Conversation history
  greetingData?: Record<string, unknown>; // Greeting agent output
  qualificationData?: Record<string, unknown>; // Qualification agent output
  closingData?: Record<string, unknown>; // Closing agent output
  nextAction?: string; // Next action to take
  metadata: Record<string, unknown>; // Additional metadata (leadId, dealId, lastAgent)
}
```

### State Transitions

```typescript
// Stage transitions handled by transition node
const NEXT_STAGE: Record<string, SalesStage> = {
  greeting: 'qualification',
  qualification: 'closing',
  closing: 'completed',
};

// Transition happens when:
// - Agent sets isComplete = true
// - Agent sets dealClosed = true
const shouldTransition = agentOutput.isComplete || agentOutput.dealClosed;
```

---

## Agent Orchestration

### LangGraph Configuration

```typescript
const graph = new StateGraph(StateAnnotation)
  // Add nodes
  .addNode('greeting', greeting)
  .addNode('qualification', qualification)
  .addNode('closing', closing)
  .addNode('update_lead', updateLead)
  .addNode('transition', transition)

  // Routing logic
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
```

### Agent Interface

All agents follow the same interface:

```typescript
// LLM Agent
export default callAgent({
  name: 'greeting',
  prompt: () => () => 'Your system prompt...',
  schema: {
    /* JSON Schema */
  },
  variables: (state) => ({
    /* Extract from state */
  }),
  serializer: (vars) => ({
    /* Serialize for prompt */
  }),
  temperature: 0.7,
  model: 'gpt-4o-mini',
});

// Logic Node (Non-LLM)
export default createLogicNode({
  name: 'transition',
  handler: async (state) => {
    // Pure logic, no LLM
    return { stage: 'qualification', nextAction: 'transition_to_qualification' };
  },
});
```

---

## Error Handling

### Philosophy: Quick-Fail

```typescript
// ✅ Technical errors crash immediately (correct!)
const db = unwrap(createSupabaseClientFromEnv()); // No DB? → Crash
const lead = unwrap(await leadRepo.create(data)); // Can't create? → Crash
const leadId = state.metadata['leadId'] as string; // No leadId? → Crash

// ✅ Business errors handled gracefully
if (!conversation) {
  return { messages: [], conversationId: null }; // User has no conversation? OK
}

if (slots.length === 0) {
  return {}; // No slots collected yet? OK
}
```

### Express Error Handler

```typescript
// Global error handler catches all unhandled errors
app.use((err: Error, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    error: 'Internal server error',
    details: err.message,
  });
});

// Async handler wrapper
export const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};
```

---

## Database Design

### Entity Relationship

```
conversations (1) ──┐
                    ├─→ messages (N)
                    │
                    └─→ leads (1)
                           │
                           └─→ deals (1)
```

### Key Tables

**conversations**

- Stores conversation state
- Tracks current stage
- Contains agent-specific data (greetingData, qualificationData, closingData)

**messages**

- Conversation history
- Roles: system, user, assistant

**leads**

- Customer information
- Linked to conversation

**deals**

- Order information
- Status tracking (new, qualifying, negotiating, won, lost)

---

## Performance Considerations

1. **Database Queries**
   - Indexed on `user_id` and `conversation_id`
   - Minimal queries per request (3-4 total)

2. **State Size**
   - Messages are capped at reasonable limit
   - Only relevant data in state

3. **LLM Calls**
   - One LLM call per user message
   - Structured output reduces parsing overhead

4. **Caching**
   - No caching currently (stateless API)
   - Future: Redis for session management

---

## Future Enhancements

1. **Testing**
   - Unit tests for agents
   - Integration tests for graph flow
   - E2E tests for UI

2. **Monitoring**
   - LangSmith integration
   - Metrics collection
   - Error tracking (Sentry)

3. **Features**
   - Multi-language support
   - Voice interface
   - Analytics dashboard
   - A/B testing framework

4. **Scalability**
   - Horizontal scaling with Redis state store
   - Queue system for async processing
   - CDN for static assets

---

## Conclusion

This architecture demonstrates:

- ✅ Production-grade code organization
- ✅ Functional programming principles
- ✅ Type-safe development
- ✅ Clean separation of concerns
- ✅ Maintainable and testable code

Perfect for showcasing modern TypeScript, AI, and architectural skills in a portfolio.
