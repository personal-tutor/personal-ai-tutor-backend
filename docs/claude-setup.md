# Claude Code setup

Which Claude Code tools this project uses, and which were looked at. Reviewed on 2026-12-26. Task: issue #1.

Nothing is added without agreement. Check the tool again before you connect it, because this list gets old.

## Connected

| Tool | Where | What for |
|---|---|---|
| superpowers | all repos | design, plans, TDD, debugging |
| claude-security | all repos | security scans |
| hookify | all repos | create hooks from mistakes |
| skill-creator | all repos | create and test own skills |
| claude-md-management | all repos | keep `CLAUDE.md` up to date |
| learning-output-style | project repos | asks the user to write key pieces of code |
| frontend-design | frontend | UI design guidance |
| typescript-lsp | backend, frontend | type errors and code navigation |
| pyright-lsp | backend | the same for Python |
| dev-kit (`claude-kit`) | project repos | `writing-tickets` and `grill-me` skills, GitHub MCP, Context7 |
| Playwright MCP | frontend | check the UI in a browser |
| Neon MCP (read only) | backend | look at the database schema and data |

Permission rules in `.claude/settings.json` of each repo block merge, deploy and reading secrets. Claude may push branches, and a hook of the `dev-kit` plugin reviews each push.

## Set up on a new computer

1. Install Node.js and the language servers: `npm install -g typescript-language-server typescript pyright`.
2. Set the `GITHUB_PAT` environment variable.
3. Add the marketplaces once: `claude plugin marketplace add anthropics/claude-plugins-official` and `claude plugin marketplace add personal-tutor/claude-kit`.
4. In each cloned repo, install the plugins listed in its settings:

       node -e "for (const p in require('./.claude/settings.json').enabledPlugins) require('child_process').execSync('claude plugin install ' + p + ' --scope project', { stdio: 'inherit' })"

5. Start Claude Code in the repo, approve the MCP servers and sign in to Neon with `/mcp`.

The commands need the `claude` CLI. The VS Code extension does not add it to PATH; without the CLI, install the same plugins with `/plugins`.

Not stored in the repos: personal `~/.claude/CLAUDE.md` and MCP servers that need a personal key (for example Stitch).

## Later

| Tool | When | What for |
|---|---|---|
| security-guidance | first code (#2, #3) | checks new code for secrets and injections; uses subscription limits |
| Claude Code Setup | after the skeletons (#2, #3) | one run to suggest hooks, skills and MCP servers from real code |
| PR Review Toolkit | first pull requests with code | extra review of tests, error handling and types; the built-in `/code-review` may be enough |
| impeccable | first UI screens | design commands such as audit and polish, on top of frontend-design |
| strix | after the first deploy | AI penetration test of this app only; needs Docker, Python and a paid LLM API |
| graphify | when the codebase is large | knowledge graph of code and docs; sends docs and images to an LLM API |

## Not recommended for now

| Tool | Reason |
|---|---|
| agent-skills, BMAD, gstack | a second development process next to superpowers |
| Engineering plugin | standups, incidents and decision records for teams; the rest is covered |
| find-skills | installs skills nobody has reviewed |
| rtk | rewrites commands, so test first that the permission rules still work |
| Microsoft Learn MCP | documentation for Microsoft products; this stack uses Google Cloud, Context7 covers libraries |
| Datadog plugin | paid product; Google Cloud logging and monitoring fit the budget (#21) |
