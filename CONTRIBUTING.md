# Contributing to Echo

Thanks for helping make Echo better. This document explains the conventions used in this repository.

## Getting started

1. Fork the repository and clone your fork.
2. Run `npm install`.
3. Copy `.env.example` to `.env` and add your own test bot token.
4. Run `npm run deploy:commands` and `npm run dev`.

## Ground rules

- **All user-facing text must be in English** — command names, descriptions, button labels, modal titles, embed fields, and error messages.
- **Keep commands small.** Prefer background automations in `src/tasks/` over new manual commands where possible.
- **Respect the module layout:** commands go in `src/commands/`, interaction handlers in `src/components/`, gateway events in `src/events/`, scheduled work in `src/tasks/`, and database queries in `src/database/repositories/`.
- **Every database row is scoped by `guild_id`.** Never write a query that assumes a single server.
- **Never commit secrets.** `.env`, database files, and logs are ignored by Git.

## Code style

- CommonJS (`require` / `module.exports`), no transpiler.
- 2-space indentation, semicolons, single quotes.
- Async code uses `async/await`; always catch errors in event and task handlers so one failed guild cannot stop the scheduler.
- Reuse helpers from `src/utils/embeds.js` and `src/utils/time.js` for consistent visuals and timestamps.

## Before opening a pull request

```bash
npm run check
npm run smoke
```

Then describe what changed, why, and how you tested it. Screenshots of embeds are appreciated for UI changes.

## Reporting bugs

Open an issue with: what you expected, what happened, your Node.js version, and the relevant log lines (with tokens removed).

By contributing, you agree that your work is licensed under the MIT License.
