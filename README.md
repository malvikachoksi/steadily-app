# Tickora

Daily life management app: tasks, habits, journal, notes, expenses, reminders, daily review, and an AI assistant.

## Structure

```
tickora/
├── mobile/    React Native (Expo, Expo Router, TypeScript) app for Android and iOS
├── backend/   Node.js, Express, TypeScript, PostgreSQL, Prisma API
└── docs/      Requirements, architecture, API docs, setup
```

### Mobile (`mobile/src/`)

- `app/` — Expo Router route files only
- `features/` — per-feature logic (auth, tasks, habits, journal, notes, expenses, reminders, daily-review, ai-assistant)
- `components/` — reusable UI (`common/`, `layout/`, and per-feature folders)
- `services/` — API client and notification services
- `hooks/`, `store/`, `types/`, `utils/`, `constants/`, `theme/`

### Backend (`backend/src/`)

- `modules/<feature>/` — `*.routes.ts`, `*.controller.ts`, `*.service.ts`, `*.repository.ts`, `*.validation.ts`, `*.test.ts`
- `config/`, `middleware/`, `common/{errors,validation,utils}/`, `jobs/`

## Getting started

```
cd mobile
npm install
npm start
```
