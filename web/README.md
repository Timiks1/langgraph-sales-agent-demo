# Sales Agent Web

Web interface for the sales agent demo. A simple chat for talking to the agent and a lead creation form.

## Features

- Real-time chat with the sales agent
- Conversation history
- Conversation reset
- Creating new leads

## Setup

1. Install dependencies:
```bash
cd web
pnpm install
```

2. Start the dev server:
```bash
pnpm dev
```

The app will be available at `http://localhost:3000`

## Structure

```
web/
├── src/
│   ├── components/
│   │   ├── Chat.tsx       # Chat component
│   │   └── LeadForm.tsx   # Lead creation form
│   ├── api/
│   │   └── client.ts      # API client
│   ├── App.tsx            # Main app
│   └── main.tsx           # Entry point
└── index.html
```

## Tech Stack

- React 18
- TypeScript
- Vite
- CSS Modules

## API Integration

The app connects to the backend API via the `/api` proxy (configured in `vite.config.ts`).

The backend must be running at `http://localhost:3001`.
