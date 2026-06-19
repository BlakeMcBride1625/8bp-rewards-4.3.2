# 8 Ball Pool Rewards System

Automated daily rewards claiming system for 8 Ball Pool. A full-stack platform combining browser automation, Discord bot management, web dashboards, and comprehensive monitoring.

## Architecture

```
Frontend (React 18 + TypeScript)
    |
Backend API (Node.js + Express + TypeScript)
    |
    +-- PostgreSQL 14+ (unified database)
    +-- Playwright (browser automation)
    +-- Discord.js (three bots: main, verification, status)
    +-- node-cron (scheduled claims)
    +-- WebSocket (real-time updates)
```

| Component | Technology | Purpose |
|-----------|-----------|---------|
| Frontend | React 18, TypeScript, Tailwind CSS | User dashboard, admin panel, leaderboard |
| Backend | Node.js, Express, TypeScript | REST API, authentication, data management |
| Database | PostgreSQL 14+ | Registrations, claims, verifications, logs |
| Automation | Playwright | Headless browser claiming with concurrent pool |
| Main Bot | Discord.js 14 | User registration, notifications, admin commands |
| Verification Bot | Discord.js 14, OpenAI Vision | Rank verification from profile screenshots |
| Status Bot | Discord.js 14 | Service health monitoring and alerts |
| Deployment | Docker Compose | Containerised multi-service orchestration |

## Quick Start

### Prerequisites

- Node.js 18+
- PostgreSQL 14+ (or Docker)
- Discord bot token

### Setup

```bash
git clone https://github.com/gitEpildev/8bp-rewards-5.2-Public.git
cd 8bp-rewards-5.2-Public

npm install
cd frontend && npm install && cd ..

cp .env.example .env
# Edit .env with your configuration (see docs/DEVELOPMENT.md)
```

### Run with Docker (recommended)

```bash
docker-compose up -d
docker-compose exec postgres psql -U admin -d 8bp_rewards -f /app/scripts/init-postgres.sql
```

### Run locally

```bash
npm run dev          # development
npm run build && npm start  # production
```

## Documentation

| Document | Contents |
|----------|----------|
| [docs/DEVELOPMENT.md](./docs/DEVELOPMENT.md) | Local setup, environment variables, scripts, dev workflow |
| [docs/DEPLOYMENT.md](./docs/DEPLOYMENT.md) | Docker deployment, Cloudflare tunnel, production checklist, monitoring |
| [docs/DATABASE.md](./docs/DATABASE.md) | Schema, migrations, backup/restore, performance tuning |
| [docs/API.md](./docs/API.md) | REST endpoints, Discord bot commands, WebSocket events |
| [docs/CHANGELOG.md](./docs/CHANGELOG.md) | History of major changes and migrations |

## Key Features

- Automated daily claims with configurable scheduling (4x daily by default)
- Concurrent browser pool with smart retry logic
- 4-layer duplicate detection (database, webpage state, validation, API-level)
- Real-time web dashboard with leaderboard, analytics, and screenshot gallery
- Discord OAuth with role-based access control (Owner, Admin, Member)
- Multi-channel VPS authentication (Discord DM, Telegram, Email)
- Verification bot with OpenAI Vision for rank detection
- Status monitoring bot with real-time alerts
- Screenshot capture for every claim attempt

## Security

- Discord OAuth 2.0 authentication
- JWT session management with expiration
- Role-based access control via environment variables
- Parameterised SQL queries (injection prevention)
- Rate limiting and input sanitisation
- Content Security Policy headers
- No secrets in source code

## Author

**Epildev** - [GitEpildev](https://github.com/GitEpildev)

- Website: [developer.epildevconnect.uk](https://developer.epildevconnect.uk/)
- Discord: Epildev
- Company: [Epildevconnect Ltd](https://find-and-update.company-information.service.gov.uk/company/17247566) (Company No. 17247566), registered in England and Wales

## Licence

MIT License with Additional Terms. See [LICENSE](./LICENSE) for full terms.

Copyright (c) 2026 Epildevconnect Ltd (Epildev)
