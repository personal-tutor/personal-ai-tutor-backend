# Nest.js skeleton Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** A Nest.js API with a GraphQL and an HTTP health check.

**Spec:** ../specs/2026-12-28-nest-skeleton-design.md

## Global Constraints

- `strict` mode, no `any`, no `process.env` outside the config module.
- Tests are written and seen failing before the code.

## Review Focus

- An invalid variable: the message names it and does not print its value.
- A GraphQL error never has a stack trace, also in development.
- A test run must not rewrite `schema.gql`.

### Task 1: project setup

- [ ] `package.json`, TypeScript, Vitest, oxlint and Prettier configuration; install.

### Task 2: configuration

- [ ] `src/config/environment.spec.ts`, then `validateEnvironment(config: Record<string, unknown>): Environment` with `NODE_ENV` (development, test, production) and `PORT` (1 to 65535, default 3000).

### Task 3: health checks

- [ ] `test/health.e2e-spec.ts`, then `HealthModule`: `GET /health` and `query { health { status } }` return `ok`.
- [ ] `test/graphql.e2e-spec.ts`: no stack trace for an unknown field; `schema.gql` matches the code.

### Task 4: documentation

- [ ] README commands, `.env.example`, `CLAUDE.md` and `CODE_CONVENTIONS.md`.
