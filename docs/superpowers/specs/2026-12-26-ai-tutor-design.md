# Personal AI Tutor: design

**Status:** approved 2026-12-26.
**Architecture:** variant B (Nest.js + a separate AI service in Python).

This is the main design: the product, the architecture and the backend. Details for one part live with that part:

- [Frontend design](https://github.com/personal-tutor/personal-ai-tutor-frontend/blob/main/docs/design.md)
- [Infrastructure design](https://github.com/personal-tutor/personal-ai-tutor-infrastructure/blob/main/docs/design.md)

Tasks are GitHub issues in each repo, tracked on the `personal-ai-tutor-project` board.

## Why

1. A personal trainer: learn new technologies, practise and repeat them so they are not forgotten.
2. A strong portfolio project, built with good practices (AI-driven development).

What does not work today: lectures skip use cases and unclear points; there is little interaction and few visuals; without repetition, theory and syntax are forgotten in a few days; there are no summaries; knowledge about AI gets old fast.

## Non-goals and anti-goals

- Not a product for other people: there is one user.
- The career module is not the core. It can be fully switched off to save money.
- The project fails if it is built for years but cannot be used for learning, or if strangers or bots can increase the bill.

## Constraints

- Running cost (cloud + AI) is at most $5 a month, less is better.
- Every tool, skill, hook, MCP server or plugin is agreed on before it is connected.
- Used on a computer and an Android phone, in short (5 minute) and long sessions.
- Learning materials are in Ukrainian, with technical terms in English. A language switch will be discussed later.

## Architecture options

| Option | For | Against |
|---|---|---|
| A. One Nest.js service with AI inside (TypeScript) | simplest | less Python practice for AI |
| **B. Nest.js + a separate Python AI service** (chosen) | deeper AI learning, easy to add ML and features | two services, longer cold start |
| C. Everything in Python | one backend language | no Nest.js |

## Stack

- Backend: Nest.js.
- API for the frontend: GraphQL (chosen for learning, not to save money).
- AI service: Python + LangGraph, in the `ai-service/` folder of the backend repo.
- Frontend: React SPA (Vite), installable on the phone as a PWA.
- Database: Neon (PostgreSQL + pgvector).
- Hosting and infrastructure as code: Cloud Run and Terraform.

The AI service is private: only Nest.js can call it.

## Features

### Topics and materials

- Sources: official documentation (reliable and current) and my own PDFs, links and notes, including things studied outside the app.
- New topic: name and materials → source search → **the user approves the sources and the plan** → generation of a summary, diagrams and cards.
- A short test is offered, to skip what is already known.
- Generated content is saved and not generated again.
- Visuals: diagrams and examples. Mermaid instead of generated images.
- A downloadable summary with a review of my own mistakes.

### Practice

- Quizzes and cards with a correct answer.
- Coding tasks that run.
- Finding bugs in other people's code, fixing an architecture.
- Open answers, explaining in my own words.
- Mixed mode by default; the exercise type can be chosen.
- Questions to the AI while studying; an answer can be saved to the summary and cards.

### Repetition

- Spaced repetition algorithm (FSRS).
- After a break, the backlog of reviews is spread over several days, weakest first.

### Mistakes ("My mistakes")

- A mistake gives a hint and a second try.
- Tasks with mistakes are saved and can be discussed with the AI in detail.
- After the second failure, an explanation with a link to the documentation is shown.
- An answer after a hint counts as weak: the card comes back sooner.
- A mistake is closed after two correct answers without a hint on different days.

### Progress

- Topic map: learned, fading, gaps. At first a list with colours.
- "Explain it to me": the user explains, the AI asks follow-up questions.
- Weekly summary: what was repeated, where results dropped, what is next.

### Other

- Telegram: reminders, repetition, exercises, summaries. It has its own entry with a secret key and a chat check, because a bot cannot pass IAP.
- Podcasts about a topic. First a notebook through the Gemini Notebook API with a manual Audio Overview; later our own TTS.
- A check whether learned material is out of date (especially AI topics).
- ML where it makes sense: tuning FSRS on the answer history.
- Career module (vacancies, code audit, CV), can be switched off.

## Stages

1. Topics from documentation and own materials, quizzes, repetition, diagrams, "My mistakes", a simple topic map.
2. Code and architecture exercises, open answers, "Explain it to me", weekly summary.
3. Telegram, podcasts, freshness check.
4. Career module.

The career module needs its own design first.

## Engineering practices

- Tests, CI/CD.
- AI code review in CI (possibly with a Google AI Studio key; on the free tier, data may be used to train models).
- Other modern practices are proposed and agreed on one by one.

## How work is organised

- Knowledge is kept as Markdown in the repos (it can be opened in Obsidian).
- Tasks: GitHub Projects, Kanban. Stages are milestones; labels are backend, frontend, infra, ai.
- All repos are public and live in the `personal-tutor` GitHub organisation.

## Check before relying on it

- The free Gemini API may use data to train models.
- The Gemini Notebook API (preview) creates notebooks and adds sources, but does not generate podcasts.
- TTS prices and free tier limits may have changed.
