# Development Guide

Local setup, environment configuration, scripts, and development workflow.

## Prerequisites

### Required Software

- **Node.js 18+**
  ```bash
  curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
  sudo apt-get install -y nodejs
  ```

- **PostgreSQL 14+** (or use Docker)
  ```bash
  sudo apt-get install postgresql postgresql-contrib
  sudo systemctl start postgresql
  sudo systemctl enable postgresql
  ```

- **Docker and Docker Compose** (recommended)
  ```bash
  curl -fsSL https://get.docker.com -o get-docker.sh
  sudo sh get-docker.sh
  sudo apt-get install docker-compose-plugin
  sudo usermod -aG docker $USER
  ```

### Required Accounts

- Discord Developer Account (for bot tokens)
- OpenAI API key (for verification bot vision processing)
- SMTP provider (for email alerts, optional)
- Cloudflare account (for tunnel/domain, optional)

## Installation

```bash
git clone https://github.com/BlakeMcBride1625/8bp-rewards-5.0-Public.git
cd 8bp-rewards-5.0-Public

# Install root dependencies
npm install

# Install frontend dependencies
cd frontend && npm install && cd ..

# Copy environment template
cp .env.example .env
```

## Environment Variables

The `.env` file is organised into sections. Below are the essential variables.

### Core (Required)

```env
NODE_ENV=development
TZ=Europe/London

# Database
POSTGRES_HOST=localhost          # Use 'postgres' for Docker
POSTGRES_PORT=5432
POSTGRES_DB=8bp_rewards
POSTGRES_USER=admin
POSTGRES_PASSWORD=your_secure_password

# Discord Bot (Main)
DISCORD_TOKEN=your_discord_bot_token
DISCORD_CLIENT_ID=your_discord_client_id
DISCORD_CLIENT_SECRET=your_discord_client_secret
DISCORD_GUILD_ID=your_server_id

# Security
JWT_SECRET=generate_strong_random_string
SESSION_SECRET=generate_strong_random_string
```

### Discord Channels

```env
REGISTRATION_CHANNEL_ID=channel_for_registrations
REWARDS_CHANNEL_ID=channel_for_claim_confirmations
SCHEDULER_CHANNEL_ID=channel_for_scheduler_notifications
ALERTS_CHANNEL_ID=channel_for_system_alerts
```

### Access Control

```env
ALLOWED_ADMINS=discord_id1,discord_id2
VPS_OWNERS=discord_id1,discord_id2
ALLOWED_VPS_ADMINS=discord_id1,discord_id2
```

### Public URLs

```env
PUBLIC_URL=https://yourdomain.com/8bp-rewards
OAUTH_REDIRECT_URI=https://yourdomain.com/8bp-rewards/auth/discord/callback
```

### Verification Bot

```env
VERIFICATION_BOT_TOKEN=your_verification_bot_token
VERIFICATION_DATABASE_URL=postgresql://admin:password@postgres:5432/8bp_rewards
VERIFICATION_RANK_CHANNEL_ID=your_rank_channel_id
VERIFICATION_STAFF_EVIDENCE_CHANNEL_ID=your_staff_evidence_channel_id
VERIFICATION_GUILD_ID=your_guild_id
VERIFICATION_ADMIN_IDS=comma,separated,admin,ids
VERIFICATION_MODERATOR_IDS=comma,separated,mod,ids
OPENAI_API_KEY=your_openai_api_key
REWARDS_API_URL=http://backend:2600
VERIFICATION_MOCK_MODE=false
```

### Status Bot

```env
BOT2_TOKEN=your_status_bot_token
BOT2_CLIENT_ID=your_status_bot_client_id
BOT2_GUILD_ID=your_guild_id
BOT2_STATUS_CHANNEL_ID=your_status_channel_id
BOT2_CHECK_INTERVAL=5
BOT2_DAILY_REPORT_INTERVAL=24
BOT2_NOTIFY_RESTORE=true
BOT2_WEBSITE_URL=https://yourwebsite.com
BOT2_API_MAIN_URL=https://api.yourwebsite.com
BOT2_BACKEND_URL=https://backend.yourwebsite.com
```

### Email (Optional)

```env
SMTP_HOST=smtp.yourdomain.com
SMTP_PORT=587
SMTP_USER=your_smtp_username
SMTP_PASS=your_smtp_password
SMTP_SECURE=false
MAIL_FROM=noreply@yourdomain.com
ADMIN_EMAILS=admin@example.com
DISCORD_TO_EMAIL_MAPPING=discord_id1:email1@example.com
```

### Telegram (Optional)

```env
TELEGRAM_BOT_TOKEN=your_telegram_bot_token
ALLOWED_TELEGRAM_USERS=telegram_id1,telegram_id2
DISCORD_TO_TELEGRAM_MAPPING=discord_id1:telegram_id1
```

### Heartbeat and Monitoring

```env
HEARTBEAT_INTERVAL_MS=5000
HEARTBEAT_TTL_MS=30000
DISABLE_HEARTBEAT=false
SERVICE_ALERT_EMAIL=your-email@example.com
SERVICE_ALERT_DISCORD_USER_ID=your_discord_user_id
```

### Claimer Settings

```env
HEADLESS=true
TIMEOUT=20000
DELAY_BETWEEN_USERS=10000
SHOP_URL=https://8ballpool.com/en/shop
CHROMIUM_PATH=/ms-playwright/chromium-1193/chrome-linux/chrome
```

### Database Pool (Optional)

```env
POSTGRES_POOL_MAX=20
POSTGRES_POOL_MIN=5
POSTGRES_IDLE_TIMEOUT=30000
POSTGRES_CONNECTION_TIMEOUT=20000
POSTGRES_QUERY_TIMEOUT=30000
```

### Generating Secrets

```bash
openssl rand -base64 32   # JWT_SECRET
openssl rand -hex 32      # SESSION_SECRET
```

### Getting Discord IDs

1. Enable Developer Mode: User Settings, Advanced, Developer Mode
2. Right-click user/server/channel and select Copy ID

## Running Locally

### Development Mode

```bash
npm run dev
```

### Production Mode

```bash
npm run build:backend
cd frontend && npm run build && cd ..
npm start
```

### Docker (recommended for full stack)

```bash
docker-compose up -d
docker-compose logs -f
```

## Port Assignments

| Service | Port | Description |
|---------|------|-------------|
| Backend API | 2600 | Express server |
| Frontend (dev) | 2500 | React dev server |
| Discord API | 2700 | Internal Discord service |
| Status Bot | 2750 | Health check service |
| PostgreSQL | 5432 | Database (internal in Docker) |

Ports to avoid (used by other services on the VPS): 3000 (Zipline), 3001 (Uptime Kuma), 3300 (Nginx), 3356 (MySQL), 8000/9443 (Portainer).

## Scripts

### Bot Management

```bash
# Validate all bot environment variables
node scripts/validate-bot-env.js

# Deploy slash commands for all three bots
node scripts/deploy-commands.js

# Force refresh commands (deletes old commands first)
node scripts/deploy-commands.js --force
```

### System Management

```bash
# Start all services
./scripts/system/start-system.sh

# Deploy full application
bash scripts/system/deploy.sh

# Check all running services
./scripts/system/check-services.sh

# Check port conflicts
./scripts/system/check-port-conflicts.sh
```

### Database

```bash
# Initialise database
psql -U admin -d 8bp_rewards -f scripts/init-postgres.sql

# Run specific migration
psql -U admin -d 8bp_rewards -f migrations/<migration_file>.sql
```

## Project Structure

```
8bp-rewards/
├── backend/
│   ├── src/
│   │   ├── routes/          # Express API routes
│   │   ├── services/        # Business logic
│   │   ├── middleware/      # Auth, error handling
│   │   └── server.ts        # Express app initialisation
│   └── logs/
├── frontend/
│   ├── src/
│   │   ├── pages/           # Page components
│   │   ├── components/      # Reusable UI components
│   │   ├── hooks/           # React hooks (useAuth, useWebSocket)
│   │   └── config/          # API configuration
│   └── build/               # Production build
├── services/
│   ├── discord-service.js   # Main Discord bot
│   ├── database-service.js  # PostgreSQL service
│   └── verification-bot/    # Verification bot (TypeScript)
├── discord-status-bot/      # Status monitoring bot (TypeScript)
├── scripts/
│   ├── system/              # System management scripts
│   ├── cloudflare/          # Cloudflare tunnel scripts
│   └── database/            # Database operation scripts
├── migrations/              # SQL migration files
├── screenshots/             # Claim screenshots (by stage)
├── logs/                    # Application logs
├── docker-compose.yml
├── Dockerfile
└── .env                     # Environment variables (not in git)
```

## Development Workflow

1. Make changes in the relevant source files
2. Backend TypeScript compiles on build; frontend has hot reload in dev mode
3. For bot changes, rebuild and restart the relevant service
4. For database changes, create a migration file in `migrations/`
5. Test locally, then deploy via Docker

## Troubleshooting

### Common Issues

**Claims not working:**
- Check PostgreSQL connection (`POSTGRES_HOST` must be `postgres` in Docker, `localhost` on host)
- Verify Playwright is installed: `npx playwright install chromium`
- Reduce browser concurrency in `browser-pool.js` if seeing timeout errors
- Check claimer logs: `docker-compose logs -f claimer`

**Discord bot offline:**
- Verify token: `curl -H "Authorization: Bot YOUR_TOKEN" https://discord.com/api/v10/users/@me`
- Check bot has required intents enabled in Developer Portal
- Check logs: `docker-compose logs -f discord-api`

**Database connection refused:**
- Docker: ensure `POSTGRES_HOST=postgres`
- Host: ensure PostgreSQL is running (`systemctl status postgresql`)
- Test connection: `psql -U admin -d 8bp_rewards -c "SELECT NOW();"`

**WebSocket disconnected:**
- Check backend is running and WebSocket service is initialised
- Verify WebSocket path: `/8bp-rewards/socket.io`
- Check frontend config in `frontend/src/config/api.ts`

**Port conflicts:**
- Run `./scripts/system/check-port-conflicts.sh`
- Or manually: `sudo lsof -i :2600`

**OAuth not working:**
- Verify redirect URI matches exactly in Discord Developer Portal
- Check `OAUTH_REDIRECT_URI` in `.env`
- Development: `http://localhost:2600/api/auth/discord/callback`
- Production: `https://yourdomain.com/8bp-rewards/auth/discord/callback`

**Email not sending:**
- Check SMTP configuration variables
- Verify `DISCORD_TO_EMAIL_MAPPING` format: `discord_id:email@example.com`
- Check backend logs for email errors

### Log Locations

- Backend: `logs/backend.log` or `docker-compose logs backend`
- Claimer: `docker-compose logs claimer`
- Discord: `docker-compose logs discord-api`
- Systemd: `journalctl -u 8bp-rewards-backend -f`
