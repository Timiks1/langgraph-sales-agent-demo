# Quick Project Setup

## Project Structure

The project is split into two subprojects:

1. **agent/** - Backend with the API server and sales agent logic
2. **web/** - Frontend with the web chat

## Step 1: Install Dependencies

```bash
# From the root directory
pnpm install
```

## Step 2: Database Setup

1. Create a project in [Supabase](https://supabase.com)
2. Open the SQL Editor in Supabase
3. Run the migration from `packages/supabase/migrations/001_initial_schema.sql`

## Step 3: Environment Configuration

```bash
# Go to the agent directory
cd agent

# Copy the example file
cp .env.example .env

# Fill in the variables in .env:
# - SUPABASE_URL - your Supabase project URL
# - SUPABASE_ANON_KEY - Anon key from Supabase
# - OPENAI_API_KEY - your OpenAI API key
# - PORT=3001 (default)
```

## Step 4: Run the App

### Option 1: Run everything at once (recommended)

```bash
# From the root directory
pnpm dev
```

This starts:
- Backend API at http://localhost:3001
- Frontend at http://localhost:3000

### Option 2: Run separately

```bash
# Terminal 1 - Backend
pnpm dev:agent

# Terminal 2 - Frontend
pnpm dev:web
```

## Step 5: Usage

1. Open your browser at http://localhost:3000
2. Start chatting with the sales agent
3. Create a lead via the form on the right

## Application Flow

```
┌─────────┐      ┌─────────┐      ┌──────────┐      ┌────────┐
│ Web UI  │─────▶│ API     │─────▶│ Agent    │─────▶│ DB     │
│ :3000   │      │ :3001   │      │ Service  │      │        │
└─────────┘      └─────────┘      └──────────┘      └────────┘
    │                 │                 │                 │
    │                 │            ┌────┴────┐           │
    │                 │            │LangGraph│           │
    │                 │            └─────────┘           │
    │                 │                 │                 │
    │                 │                 ▼                 │
    │                 │            Response               │
    │                 │◀────────────────┘                │
    │◀────────────────┘                                  │
    │                                                     │
    └─────────────────────────────────────────────────────┘
           History is saved in the database
```

## API Endpoints

### Chat
- `POST /api/chat/message` - Send a message
  ```json
  {
    "userId": "user_123",
    "message": "Hello"
  }
  ```

- `GET /api/chat/history/:userId` - Get history
- `POST /api/chat/reset` - Reset the conversation

### Leads
- `POST /api/leads` - Create a lead
  ```json
  {
    "companyName": "Acme Inc",
    "contactName": "John Doe",
    "email": "john@acme.com",
    "phone": "+1234567890"
  }
  ```

- `GET /api/leads` - Get all leads

## Troubleshooting

### Backend won't start
- Check that all variables in `agent/.env` are filled in
- Make sure the SQL migration has been applied in Supabase

### Frontend can't connect to the API
- Make sure the backend is running on port 3001
- Check the proxy settings in `web/vite.config.ts`

### TypeScript errors
```bash
# Rebuild the project
pnpm clean
pnpm build
```

## Useful Commands

```bash
# Build all projects
pnpm build

# Type checking
pnpm type-check

# Clean build artifacts
pnpm clean

# Code formatting
pnpm format
```
