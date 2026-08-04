# Sales Agent Backend

Backend API for the sales agent demo. Contains:

- **core** - LangGraph-based sales agent with SPIN/BANT methodology
- **shared** - Shared types and utilities
- **api** - REST API server for the web chat

**Database** lives in `packages/supabase` as a shared package.

## Structure

```
agent/
├── core/          # Sales agent logic (LangGraph)
├── shared/        # Shared types & models
└── api/           # REST API server

../packages/
└── supabase/      # Database layer (Supabase, shared)
```

## Setup

1. Install dependencies:
```bash
cd agent
pnpm install
```

2. Create a `.env` file:
```bash
cp .env.example .env
```

3. Fill in the environment variables:
```env
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_supabase_anon_key
OPENAI_API_KEY=your_openai_api_key
PORT=3001
```

4. Build the project:
```bash
pnpm build
```

## Running

Development mode:
```bash
pnpm dev
```

Production:
```bash
pnpm start
```

## API Endpoints

### Chat

- `POST /api/chat/message` - Send a message to the agent
- `GET /api/chat/history/:userId` - Get conversation history
- `POST /api/chat/reset` - Reset the conversation

### Leads

- `POST /api/leads` - Create a new lead
- `GET /api/leads` - Get the list of leads

## Message Processing Flow

1. The web app sends a message via `POST /api/chat/message`
2. The message is saved to the database
3. The request goes to the LangGraph agent
4. The agent's response is saved to the database
5. The response is returned to the web app
