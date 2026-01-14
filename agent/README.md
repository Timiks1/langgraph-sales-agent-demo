# Sales Agent Backend

Backend API для sales agent демо. Содержит:

- **core** - LangGraph-based sales agent с SPIN/BANT методологией
- **shared** - Общие типы и утилиты
- **api** - REST API сервер для веб-чата

**Database** находится в `packages/supabase` как shared пакет.

## Структура

```
agent/
├── core/          # Sales agent логика (LangGraph)
├── shared/        # Shared types & models
└── api/           # REST API server

../packages/
└── supabase/      # Database layer (Supabase, shared)
```

## Настройка

1. Установите зависимости:
```bash
cd agent
pnpm install
```

2. Создайте `.env` файл:
```bash
cp .env.example .env
```

3. Заполните переменные окружения:
```env
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_supabase_anon_key
OPENAI_API_KEY=your_openai_api_key
PORT=3001
```

4. Соберите проект:
```bash
pnpm build
```

## Запуск

Режим разработки:
```bash
pnpm dev
```

Продакшн:
```bash
pnpm start
```

## API Endpoints

### Chat

- `POST /api/chat/message` - Отправить сообщение агенту
- `GET /api/chat/history/:userId` - Получить историю разговора
- `POST /api/chat/reset` - Сбросить разговор

### Leads

- `POST /api/leads` - Создать нового лида
- `GET /api/leads` - Получить список лидов

## Флоу обработки сообщений

1. Веб отправляет сообщение через `POST /api/chat/message`
2. Сообщение сохраняется в БД
3. Запрос идет на LangGraph agent
4. Ответ агента сохраняется в БД
5. Ответ возвращается на веб
