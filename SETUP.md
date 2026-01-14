# Быстрая настройка проекта

## Структура проекта

Проект разделен на два подпроекта:

1. **agent/** - Backend с API сервером и sales agent логикой
2. **web/** - Frontend с веб-чатом

## Шаг 1: Установка зависимостей

```bash
# Из корневой директории
pnpm install
```

## Шаг 2: Настройка базы данных

1. Создайте проект в [Supabase](https://supabase.com)
2. Откройте SQL Editor в Supabase
3. Выполните миграцию из `packages/supabase/migrations/001_initial_schema.sql`

## Шаг 3: Конфигурация окружения

```bash
# Перейдите в директорию agent
cd agent

# Скопируйте example файл
cp .env.example .env

# Заполните переменные в .env:
# - SUPABASE_URL - URL вашего Supabase проекта
# - SUPABASE_ANON_KEY - Anon key из Supabase
# - OPENAI_API_KEY - Ваш OpenAI API ключ
# - PORT=3001 (по умолчанию)
```

## Шаг 4: Запуск приложения

### Вариант 1: Запустить все сразу (рекомендуется)

```bash
# Из корневой директории
pnpm dev
```

Это запустит:
- Backend API на http://localhost:3001
- Frontend на http://localhost:3000

### Вариант 2: Запустить отдельно

```bash
# Terminal 1 - Backend
pnpm dev:agent

# Terminal 2 - Frontend
pnpm dev:web
```

## Шаг 5: Использование

1. Откройте браузер на http://localhost:3000
2. Начните общаться с sales agent
3. Создайте лида через форму справа

## Флоу работы приложения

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
           История сохраняется в базе данных
```

## API Endpoints

### Chat
- `POST /api/chat/message` - Отправить сообщение
  ```json
  {
    "userId": "user_123",
    "message": "Hello"
  }
  ```

- `GET /api/chat/history/:userId` - Получить историю
- `POST /api/chat/reset` - Сбросить разговор

### Leads
- `POST /api/leads` - Создать лида
  ```json
  {
    "companyName": "Acme Inc",
    "contactName": "John Doe",
    "email": "john@acme.com",
    "phone": "+1234567890"
  }
  ```

- `GET /api/leads` - Получить всех лидов

## Troubleshooting

### Backend не запускается
- Проверьте, что заполнены все переменные в `agent/.env`
- Убедитесь, что применили SQL миграцию в Supabase

### Frontend не подключается к API
- Убедитесь, что backend запущен на порту 3001
- Проверьте proxy настройки в `web/vite.config.ts`

### Ошибки TypeScript
```bash
# Пересоберите проект
pnpm clean
pnpm build
```

## Полезные команды

```bash
# Собрать все проекты
pnpm build

# Проверка типов
pnpm type-check

# Очистить build артефакты
pnpm clean

# Форматирование кода
pnpm format
```
