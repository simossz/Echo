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
| 3 | **Interactive welcome** | On `guildMemberAdd`, Echo sends a light ice-breaker with a button and modal, then "bounces" the answer into the welcome channel inside an elegant embed. No command needed. |
| 4 | **Birthdays & anniversaries** | `/birthday set`, `/birthday remove`, `/birthday list`. Echo posts automatic greetings on the right day and celebrates server join anniversaries too. |
| 5 | **On This Day** | Once a day, Echo fetches a real historical event for today from the Wikimedia "On This Day" API and posts a short embed. No command needed. |
| 6 | **Time capsule** | `/capsule` stores a message with a future date or a quick interval (1 day / 1 week / 1 month) and republishes it automatically, tagging the author. |