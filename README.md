# Echo

**Community memory, voice, and conversation resonance for Discord.**

Echo is a production-ready, open-source Discord bot built with **Node.js**, **discord.js v14**, **better-sqlite3**, and **node-cron**. It turns everyday conversation into community memory: it remembers milestones, amplifies appreciation, resurfaces history, and gently checks in with your members — mostly through background automations, with only a handful of small, intuitive slash commands.

Everything in this repository — commands, descriptions, buttons, modals, embeds, responses, and documentation — is written in natural, modern English so Echo feels at home in international communities.

---

## Features

| # | Feature | How it works |
|---|---|---|
| 1 | **Guided setup** | `/setup` opens a clean admin-only panel with select menus and modals for channels, schedules, and thresholds. Settings are stored per guild, ready for a future web dashboard. |
| 2 | **Quick recap** | `/recap` summarizes the last N messages of the current channel as clean bullet points and replies ephemerally ("What did I miss?"). |
| 3 | **Interactive welcome** | On `guildMemberAdd`, Echo sends a light ice-breaker with a button and modal, then "bounces" the answer into the welcome channel inside a warm yellow embed. Each member can introduce themselves only once per server — the button is disabled afterwards — and Echo reacts with 👋 to every posted introduction. No command needed. |
| 4 | **Birthdays & anniversaries** | `/birthday set`, `/birthday remove`, `/birthday list`. Echo posts automatic greetings on the right day and celebrates server join anniversaries too. |
| 5 | **On This Day** | Once a day, Echo fetches a real historical event for today from the Wikimedia "On This Day" API and posts a short embed. No command needed. |
| 6 | **Time capsule** | `/capsule` stores a message with a future date or a quick interval (1 day / 1 week / 1 month) and republishes it automatically, tagging the author. |
| 7 | **Kudos board** | `/kudos` sends public or anonymous appreciation to another member and posts a polished embed in the Kudos channel. |
| 8 | **Hall of Fame** | A configurable ⭐ reaction threshold (default 5–10, never 1) automatically saves and reposts popular messages, with duplicate protection. |
| 9 | **Weekly check-in** | Once a week Echo posts a message with 3–4 quick buttons and aggregates votes anonymously, with a clean results summary. No command needed. |
| 10 | **Suggestions & feedback** | `/suggest` posts an idea publicly or anonymously with 👍 / 👎 voting buttons. |
| 11 | **Server Wrapped** | `/wrapped` builds a monthly or yearly Spotify-Wrapped-style recap: top channels, Hall of Fame highlights, total kudos, and milestones. |

### Roadmap (not implemented yet — architecture is ready)

- **Web Dashboard**: a dedicated site for server configuration and stats, synced with the same settings database.
- **Interactive polls (`/poll`)**: button-based polls with live percentage bars and automatic closing.

---

## Commands

| Command | Description | Access |
|---|---|---|
| `/help` | List every available command and automation | Everyone |
| `/setup` | Open the admin configuration panel | Administrators |
| `/recap [limit]` | Summarize recent messages in the current channel (ephemeral) | Everyone |
| `/birthday set` | Register your birthday (day, month, optional year) | Everyone |
| `/birthday remove` | Remove your birthday | Everyone |
| `/birthday list` | List birthdays in this server | Everyone |
| `/capsule` | Write a message to the future | Everyone |
| `/kudos` | Send appreciation to a member | Everyone |
| `/suggest` | Share an idea or feedback | Everyone |
| `/wrapped [period]` | Generate a server recap embed | Everyone |

Background automations (welcome, birthdays, On This Day, capsules, weekly check-in, Hall of Fame) require **no commands**.

---

## Prerequisites

- **Node.js 20 or newer** (includes global `fetch` and `node --watch`)
- A **Discord application** with a bot token
- **Server Members Intent** and **Message Content Intent** enabled in the Discord Developer Portal (the bot uses message content for recap and stats)

> **Note:** `better-sqlite3` is a native module. If installation fails, make sure you have a C++ build toolchain installed (e.g. Visual Studio Build Tools on Windows, `build-essential` on Linux) or use a Node version with prebuilt binaries available.

---

## Installation & local run

### 1. Clone the repository

```bash
git clone https://github.com/simossz/Echo.git
cd Echo
```

### 2. Install dependencies

```bash
npm install
```

### 3. Create the environment file

```bash
cp .env.example .env      # Windows: copy .env.example .env
```

Fill in the values (see [Environment variables](#environment-variables)). At minimum you need `DISCORD_TOKEN` and `CLIENT_ID`.

### 4. Invite the bot

Create an invite URL with these scopes and permissions:

```text
https://discord.com/api/oauth2/authorize?client_id=YOUR_CLIENT_ID&permissions=8&scope=bot%20applications.commands
```

(For production, replace `permissions=8` with least-privilege permissions: view channels, send messages, embed links, add reactions, read message history, use external emojis, and send messages in threads.)

### 5. Slash commands

Echo registers its commands automatically on the first successful start after a definition changes — only when needed, so normal restarts are cheap. You can also register them manually at any time:

```bash
npm run deploy:commands
```

If `GUILD_ID` is set, commands are registered instantly in that one server (ideal for development). If it is empty, they are registered globally (can take up to an hour to propagate the first time).

> Make sure the bot was invited with the **`applications.commands`** scope, not just `bot`. Without it, Discord will never show slash commands even though the bot is in the server.

### 6. Start the bot

```bash
npm run dev     # development, auto-restart on file changes
npm start       # production
```

On first start, Echo creates `data/echo.db` and all tables automatically. Run `/setup` in your server to configure channels and schedules.

---

## Environment variables

All variables live in `.env` (never commit this file). See `.env.example` for the documented template.

| Variable | Required | Description |
|---|---|---|
| `DISCORD_TOKEN` | Yes | Bot token from the Discord Developer Portal. |
| `CLIENT_ID` | Recommended | Application client ID, used to register slash commands. Auto-detected from the token while the bot runs; required by `npm run deploy:commands`. |
| `GUILD_ID` | No | Dev server ID. When set, slash commands register only there and update instantly. |
| `OWNER_ID` | No | Your user ID, used for optional owner-only diagnostics. |
| `DATABASE_PATH` | No | Path to the SQLite file. Default: `./data/echo.db`. |
| `TIMEZONE` | No | IANA timezone for scheduled tasks. Default: `UTC`. |
| `LOG_LEVEL` | No | `debug`, `info`, `warn`, or `error`. Default: `info`. |
| `OPENAI_API_KEY` | No | Enables AI-powered `/recap`. Leave empty to use the built-in extractive fallback. |
| `OPENAI_MODEL` | No | Model used when the key is set. Default: `gpt-4o-mini`. |

> **AI integration:** `src/utils/ai.js` is a small adapter. Replace or extend `summarize()` to plug in any provider (OpenAI, Anthropic, a local model). Without a key, Echo still produces a clean bullet summary from the most reacted and longest messages.

---

## Project structure

```text
src/
├── index.js              Client bootstrap and service wiring
├── config.js             Environment + defaults
├── commands/             Slash commands
├── components/           Button, modal, and select-menu handlers
├── events/               Gateway event listeners
├── tasks/                node-cron automations
├── services/             External APIs (Wikimedia)
├── database/             SQLite connection, schema, repositories
└── utils/                Logger, embeds, time, permissions, AI adapter
scripts/                  Command deployment and syntax check
```

Each guild is identified by its `guild_id` in every table, so settings and data are isolated per server and ready to be read by a future web dashboard.

---

## Contributing

Contributions are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) first. In short:

```bash
git checkout -b feature/your-feature
npm run check
npm run smoke
git commit -m "Add your feature"
git push origin feature/your-feature
```

Keep all user-facing strings in English, follow the existing module layout, and add tests or notes for behavior changes where relevant.

---

## License

Released under the [MIT License](LICENSE). Use it, fork it, improve it — just keep the attribution.

---

*Made with resonance. Echo remembers what matters.*
