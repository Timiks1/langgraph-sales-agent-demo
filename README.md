# LangGraph Sales Agent Demo

> Professional AI Sales Agent implementing SPIN/BANT methodologies with LangGraph state-based orchestration

[![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue)](https://www.typescriptlang.org/)
[![LangGraph](https://img.shields.io/badge/LangGraph-Latest-green)](https://langchain.com/langgraph)
[![pnpm](https://img.shields.io/badge/pnpm-8+-yellow)](https://pnpm.io/)

## Overview

This project demonstrates a sophisticated sales agent architecture using:
- **LangGraph** for state-based multi-agent orchestration
- **SPIN Selling** methodology for discovery
- **BANT Framework** for lead qualification
- **Supabase** for conversation persistence
- **Web Chat Interface** for user interaction

Perfect for portfolio/resume showcasing modern AI agent architecture with clean, production-ready code.

## Architecture

### System Architecture

```mermaid
graph TB
    User[Web User] --> WebUI[Web Chat UI]
    WebUI --> API[REST API]
    API --> AgentService[Agent Service]
    AgentService --> SalesGraph[Sales StateGraph]
    AgentService --> DB[(Supabase)]

    SalesGraph --> Discovery[Discovery Agent<br/>SPIN Methodology]
    SalesGraph --> Qualification[Qualification Agent<br/>BANT Framework]
    SalesGraph --> Closing[Closing Agent]

    Discovery -.->|Transition| Qualification
    Qualification -.->|Qualified| Closing
    Qualification -.->|Disqualify| End[End]
    Closing --> End

    Discovery --> LLM[OpenAI GPT]
    Qualification --> LLM
    Closing --> LLM

    style Discovery fill:#a8dadc
    style Qualification fill:#457b9d
    style Closing fill:#1d3557
    style SalesGraph fill:#f1faee
```

### State Flow Diagram

```mermaid
stateDiagram-v2
    [*] --> Discovery: Start

    Discovery --> Discovery: Continue SPIN
    Discovery --> Qualification: SPIN Complete

    Qualification --> Qualification: Continue BANT
    Qualification --> Closing: Qualified (Score >= 60)
    Qualification --> Disqualified: Score < 40

    Closing --> Closing: Continue Closing
    Closing --> Completed: Deal Closed

    Disqualified --> [*]
    Completed --> [*]

    note right of Discovery
        SPIN Phases:
        - Situation
        - Problem
        - Implication
        - Need-payoff
    end note

    note right of Qualification
        BANT Criteria:
        - Budget
        - Authority
        - Need
        - Timeline
    end note
```

### Project Structure

```
langgraph-sales-agent-demo/
├── packages/
│   └── supabase/        # Supabase integration (shared)
│       ├── client.ts    # Database client
│       ├── migrations/  # SQL migrations
│       └── repositories/# Conversations, messages, leads repos
│
├── agent/               # Backend agent service
│   ├── shared/          # Types, models, utilities
│   │   ├── types/       # AgentState, Message types
│   │   ├── models/      # SPIN/BANT data models
│   │   └── utils/       # Result, validation, functional utils
│   │
│   ├── core/            # LangGraph agents
│   │   ├── agents/      # Discovery, Qualification, Closing
│   │   ├── graph/       # StateGraph orchestration
│   │   └── prompts/     # Agent system prompts
│   │
│   └── api/             # REST API server
│       ├── routes/      # Chat, leads endpoints
│       └── services/    # Agent service integration
│
├── web/                 # Frontend web interface
│   ├── src/
│   │   ├── components/  # Chat, LeadForm components
│   │   ├── api/         # API client
│   │   └── App.tsx      # Main application
│   └── index.html
│
├── .env.example         # Environment variables template
├── pnpm-workspace.yaml  # Monorepo configuration
└── tsconfig.base.json   # Shared TypeScript config
```

## Tech Stack

- **Runtime**: Node.js 20+
- **Language**: TypeScript 5.3 (strict mode)
- **AI Framework**: LangChain + LangGraph
- **LLM**: OpenAI GPT-4
- **Database**: Supabase (PostgreSQL)
- **Backend**: Express.js REST API
- **Frontend**: React 18 + Vite
- **Package Manager**: pnpm (workspaces)
- **Code Style**: Prettier

## Key Features

### Functional Programming
- Railway-oriented programming with `Result<T, E>` type
- Quick-fail error handling
- Pure functions and immutability
- Composable utilities

### SPIN Selling (Discovery)
- **Situation**: Understanding current state
- **Problem**: Identifying pain points
- **Implication**: Exploring consequences
- **Need-payoff**: Highlighting solution value

### BANT Qualification
- **Budget**: Financial capacity (25 pts)
- **Authority**: Decision-making power (25 pts)
- **Need**: Business requirement (25 pts)
- **Timeline**: Purchase timeframe (25 pts)
- **Scoring**: >= 60 points = Qualified

### State-Based Orchestration
- LangGraph `StateGraph` for agent routing
- Conditional transitions based on agent output
- Persistent state in Supabase
- Conversation history management

## Getting Started

### Prerequisites

```bash
node >= 20.0.0
pnpm >= 8.0.0
```

### Installation

```bash
# Clone repository
git clone <your-repo-url>
cd langgraph-sales-agent-demo

# Install dependencies
pnpm install
```

### Environment Setup

```bash
# Copy environment template to agent directory
cd agent
cp .env.example .env

# Edit .env with your credentials:
# - OPENAI_API_KEY: Your OpenAI API key
# - SUPABASE_URL: Your Supabase project URL
# - SUPABASE_ANON_KEY: Your Supabase anon key
# - PORT: API server port (default: 3001)
```

### Database Setup

1. Create a Supabase project
2. Run the migration script:

```bash
# In Supabase SQL Editor, run:
cat packages/supabase/migrations/001_initial_schema.sql
```

### Running the Application

```bash
# Development mode (runs both agent API and web UI)
pnpm dev

# Or run separately:
pnpm dev:agent   # Start backend API on :3001
pnpm dev:web     # Start frontend on :3000

# Production build
pnpm build
pnpm start:agent
```

## Usage

1. Open http://localhost:3000 in your browser
2. The system will automatically create a user ID for you
3. Start chatting with the sales agent
4. The agent will guide you through:
   - Discovery phase (SPIN questions)
   - Qualification phase (BANT criteria)
   - Closing phase (proposal & next steps)
5. Use the "Reset" button to start a new conversation
6. Create new leads using the form on the right

## Message Flow

```
Web UI → POST /api/chat/message → Save to DB → Agent Process → Save Response to DB → Return to Web
```

## Project Highlights for Resume

- **Clean Architecture**: Monorepo with clear separation of concerns
- **Type Safety**: Strict TypeScript with comprehensive type coverage
- **Functional Patterns**: Railway-oriented programming, Result types
- **Modern AI Stack**: LangGraph state machines, multi-agent orchestration
- **Production Ready**: Error handling, logging, database persistence
- **Best Practices**: Prettier formatting, modular design, documentation

## Code Examples

### Functional Error Handling

```typescript
// Railway-oriented programming
const result = await conversationRepo.create(data);

if (isSuccess(result)) {
  const conversation = result.value;
  // Continue with success
} else {
  // Quick fail
  return failure(result.error);
}
```

### Agent State Management

```typescript
const state: AgentState = {
  conversationId,
  userId,
  stage: 'discovery',
  messages: [...],
  spinData: {},
  bantData: {},
};

const result = await salesGraph.invoke(state);
```

## Development

```bash
# Type checking
pnpm type-check

# Format code
pnpm format

# Build all packages
pnpm build

# Clean build artifacts
pnpm clean
```

## License

MIT

---

**Built with** ❤️ **using LangGraph, TypeScript, and functional programming principles**
