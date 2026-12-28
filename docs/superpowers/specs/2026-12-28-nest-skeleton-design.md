# Nest.js skeleton with GraphQL: design

**Status:** approved 2026-12-28. Task: #2.

## Intent

A base for every backend feature: configuration, tests, code checks and two health checks.

## Goals and non-goals

The scope, out of scope and acceptance criteria are in issue #2.

## Approaches

| Approach | For | Against |
|---|---|---|
| **Each local replacement for a cloud service comes with the feature that uses it** (chosen) | it can be tested against real calls | the local setup grows step by step |
| All emulators and fakes now | complete setup early | nothing calls them yet, so they can drift from the real APIs |

## Decisions

- Nest.js 12 (ESM), TypeScript 6, pnpm, Apollo Server 5.
- Vitest instead of Jest, and oxlint instead of ESLint. Prettier stays.
- `schema.gql` is in the repo root. It is written only in development. A test fails when it does not match the code.
- No external monitoring service (`@nestjs/observe`).

## Local replacements for later tasks

| Cloud service | Local | Task |
|---|---|---|
| Neon | PostgreSQL with pgvector in Docker | #4 |
| Gemini API | fake provider in `ai-service` | #3 |
| AI service (in Nest.js tests) | stub with the same contract | #3 |
| File storage | not decided | #11 |
