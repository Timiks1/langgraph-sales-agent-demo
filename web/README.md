# Sales Agent Web

Веб-интерфейс для sales agent демо. Простой чат для общения с агентом и форма создания лидов.

## Возможности

- Чат с sales агентом в реальном времени
- История разговоров
- Сброс разговора
- Создание новых лидов

## Настройка

1. Установите зависимости:
```bash
cd web
pnpm install
```

2. Запустите dev сервер:
```bash
pnpm dev
```

Приложение будет доступно на `http://localhost:3000`

## Структура

```
web/
├── src/
│   ├── components/
│   │   ├── Chat.tsx       # Компонент чата
│   │   └── LeadForm.tsx   # Форма создания лида
│   ├── api/
│   │   └── client.ts      # API client
│   ├── App.tsx            # Main app
│   └── main.tsx           # Entry point
└── index.html
```

## Технологии

- React 18
- TypeScript
- Vite
- CSS Modules

## API Integration

Приложение подключается к backend API через `/api` proxy (настроено в `vite.config.ts`).

Backend должен быть запущен на `http://localhost:3001`.
