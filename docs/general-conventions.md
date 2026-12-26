# General code conventions

Shared by all repos. Each repo adds its own rules in `CODE_CONVENTIONS.md`. These are a starting point: change them when the code shows a better way.

## Code

- Code, names, comments and commit messages are in simple English.
- Write the simplest code that solves the task. Do not build for later.
- Names say what a thing is or does. No unclear short names.
- One file, one responsibility.
- A comment explains why, not what.
- No dead or commented-out code.
- Handle errors where you can do something about them. Never swallow one silently.
- Validate input at the edges (API, files, AI output), then trust the types.

## Tests

- Write a failing test first.
- Test behavior, not private details.
- A test name says the case and the expected result.
- Unit tests make no network or paid AI calls.

## Git

- One branch per issue: `feat/12-short-name`, `fix/...`, `chore/...`.
- [Conventional Commits](https://www.conventionalcommits.org/): `feat: add quiz endpoint`.
- Small pull requests, linked to the issue (`Closes #12`). CI is green before merge.

## Security and cost

- Secrets come from environment variables. Commit only `.env.example` with empty values.
- Never log tokens, keys or personal data.
- Lock dependency versions and commit the lock file.
- Every paid call (AI, cloud) has a limit.
