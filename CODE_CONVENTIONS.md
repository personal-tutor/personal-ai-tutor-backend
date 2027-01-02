# Backend code conventions

Read the [general conventions](https://github.com/personal-tutor/claude-kit/blob/main/skills/code-conventions/SKILL.md) first. Tool choices are confirmed in the skeleton tasks (#2, #3).

## Nest.js (TypeScript)

- `strict` mode. No `any`; use `unknown` and narrow it.
- One module per feature. Resolvers are thin, logic is in services, database access is in repositories.
- Use dependency injection; do not create services with `new`.
- Read configuration through one validated config module, not `process.env` in the code.
- Lint: oxlint. Format: Prettier. Tests: Vitest, `*.spec.ts` next to the file, `*.e2e-spec.ts` in `test/`.
- ESM: relative imports end in `.js`.
- Files: `kebab-case` (`quiz.service.ts`). Classes: `PascalCase`.

## GraphQL

- Code-first schema.
- Separate input types for mutations, validated with `class-validator`.
- Lists are paginated. Use DataLoader to avoid N+1 queries.
- Return clear error codes, never stack traces.
- Limit query depth and complexity.
- A breaking change goes in three steps:
  1. Backend: add the new field or argument, keep the old one and mark it `@deprecated`.
  2. Frontend: use the new one, then deploy.
  3. Backend: remove the old one, after the installed app on the phone has the new version.
- A field does not become nullable and does not change its type: add a new field. CI does not check types: it can pass a field that became nullable or changed its type, and a new required field of an input type.

## Database

- Every schema change is a migration. Do not edit an applied migration.
- Parameterised queries only.

## Python AI service (`ai-service/`)

- PEP 8 with type hints everywhere. Format and lint: Ruff. Tests: pytest.
- Pydantic models for requests, responses and LLM output.
- LangGraph: small nodes, typed state, one job per node.
- Prompts live in their own files, not inside code.
- Treat LLM output and retrieved documents as untrusted data.
- Set timeouts, retries and a token limit on every model call.
- Prompt and model changes are checked with evals (#9).
