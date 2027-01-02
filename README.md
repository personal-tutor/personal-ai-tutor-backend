# Personal AI Tutor: backend

A personal AI tutor for learning new technologies: study a topic, practise it, and repeat it so it is not forgotten. It is built for one user and is also a portfolio project.

**Status:** the API skeleton with health checks works, and so does a first version of the AI service with a fake model. Progress is tracked in the [issues](https://github.com/personal-tutor/personal-ai-tutor-backend/issues).

## Planned features

- Topics built from official documentation and my own materials, with the sources approved before generation
- Summaries, Mermaid diagrams, quizzes, cards and coding tasks
- Spaced repetition (FSRS)
- "My mistakes": hints, a second try and a discussion with the AI

## Architecture

- **API:** Nest.js with GraphQL. It also serves the built frontend.
- **AI service:** Python and LangGraph, private, called only by the API.
- **Database:** Neon (PostgreSQL with pgvector).
- **Hosting:** Google Cloud Run, described with Terraform.

The whole project has a limit of $5 a month for cloud and AI.

Read more in the [design document](https://github.com/personal-tutor/claude-kit/blob/main/docs/product/ai-tutor-design.md).

## Run locally

You need Node.js 24. pnpm comes with it through `corepack`.

```sh
corepack pnpm install
corepack pnpm start:dev
```

The server listens on port 3000:

- `GET http://localhost:3000/health`
- GraphQL with GraphiQL: `http://localhost:3000/graphql`

A query has a limit of length, depth and complexity, and a paginated list returns at most 100 items per page. The values are in [query-limits.ts](src/common/query-limits/query-limits.ts).

To change a setting, copy `.env.example` to `.env`.

| Command | What it does |
|---|---|
| `corepack pnpm test` | unit tests |
| `corepack pnpm test:e2e` | end-to-end tests |
| `corepack pnpm lint` | oxlint |
| `corepack pnpm typecheck` | TypeScript check |
| `corepack pnpm format` | Prettier |
| `corepack pnpm build` | build to `dist/` |

The AI service has its own commands: see [ai-service/README.md](ai-service/README.md).

`schema.gql` is updated when the server runs in development. Commit it with the code that changed it.

## Repositories

| Repository | What it holds |
|---|---|
| backend (this one) | API and AI service |
| [frontend](https://github.com/personal-tutor/personal-ai-tutor-frontend) | Web app |
| [infrastructure](https://github.com/personal-tutor/personal-ai-tutor-infrastructure) | Cloud setup |
| [claude-kit](https://github.com/personal-tutor/claude-kit) | Shared Claude Code skills and settings |

## License

[Apache-2.0](LICENSE)
