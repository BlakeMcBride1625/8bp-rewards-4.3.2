# API Reference

REST API endpoints, Discord bot commands, and WebSocket events.

## REST API

### Authentication

All authenticated endpoints require a valid JWT token or active session via Discord OAuth.

**Base URL:** `http://localhost:2600` (development) or your configured `PUBLIC_URL`.

### Health and Status

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/health` | No | Basic health check |
| GET | `/api/status` | No | Detailed system status |
| GET | `/api/status/database` | No | Database connection status |

### Authentication Routes

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/auth/discord` | No | Initiate Discord OAuth flow |
| GET | `/api/auth/discord/callback` | No | OAuth callback handler |
| GET | `/api/auth/status` | Session | Current auth status, role, and user info |
| POST | `/api/auth/logout` | Session | End session |

The `/api/auth/status` response:

```json
{
  "authenticated": true,
  "isAdmin": true,
  "role": "Owner",
  "user": {
    "discordId": "...",
    "username": "...",
    "avatar": "..."
  }
}
```

Roles: `Owner` (in VPS_OWNERS), `Admin` (in ALLOWED_ADMINS), `Member` (default).

### Admin Routes

All admin routes require admin or owner role.

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/bot-status-public` | Discord bot connection status |
| GET | `/api/admin/registrations` | List all registrations |
| GET | `/api/admin/claim-records` | List claim records |
| GET | `/api/admin/screenshots/:userId` | Get screenshots for a user |
| POST | `/api/admin/claim/all` | Trigger claim for all users |
| POST | `/api/admin/claim/single` | Trigger claim for one user |
| DELETE | `/api/admin/screenshots/:userId` | Clear screenshots for a user |

### User Routes

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/user/dashboard` | Session | User dashboard data |
| GET | `/api/user/accounts` | Session | Linked accounts |
| POST | `/api/user/profile-image/discord-toggle` | Session | Toggle Discord avatar |

### Leaderboard

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/leaderboard` | No | Public leaderboard data |

Query parameters: `period` (7d, 30d, all), `sort` (items, level), `limit`, `offset`.

Response includes: `user_id`, `username`, `eight_ball_pool_id`, `account_level`, `account_rank`, `items_claimed`, `success_rate`.

### Internal Endpoints

Used for service-to-service communication within Docker network.

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/internal/verification/sync` | Verification bot syncs data to registrations |
| POST | `/api/heartbeat/beat` | Service heartbeat for monitoring |

### VPS Access

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/vps/request-code` | Admin | Request VPS access code |
| POST | `/api/vps/verify-code` | Admin | Verify access code |

Code delivery channels: Discord DM (16-char hex), Telegram (16-char hex), Email (6-digit PIN). Codes expire after 5 minutes.

## Discord Bot Commands

### Main Bot

**User Commands:**

| Command | Description | Usage |
|---------|-------------|-------|
| `/register` | Register for automated claims | `/register id:<8bp_id> username:<name>` |
| `/link-account` | Link Discord to existing account | `/link-account id:<8bp_id>` |
| `/my-accounts` | View your linked accounts | `/my-accounts` |
| `/help` | Show help information | `/help` |

**Admin Commands:**

| Command | Description | Usage |
|---------|-------------|-------|
| `/list-accounts` | List all registered accounts | `/list-accounts` |
| `/check-accounts` | Check account statuses | `/check-accounts` |
| `/deregister` | Remove an account | `/deregister id:<8bp_id>` |
| `/clear` | Delete bot messages | `/clear [amount] [user]` |
| `/dm-rm-rf` | Delete all bot DMs | `/dm-rm-rf` |
| `/server-status` | Check bot server status | `/server-status` |
| `/website-status` | Check website status | `/website-status` |
| `/ping-discord` | Ping Discord API | `/ping-discord` |
| `/ping-website` | Ping website | `/ping-website` |
| `/md` | Markdown test | `/md` |

### Verification Bot

| Command | Description | Required Permission |
|---------|-------------|-------------------|
| `/recheck` | Re-run verification on a screenshot | Manage Messages |
| `/cleanup-dms` | Clean up bot DM messages | Manage Guild |
| `/unlink-screenshot` | Remove screenshot lock | Administrator |
| `/status` | Show verification metrics | Manage Guild |
| `/dm-rm-rf` | Delete all bot DMs | Administrator |

### Status Bot

| Command | Description | Required Permission |
|---------|-------------|-------------------|
| `/status` | Check current status of all monitored services | Everyone |
| `/uptime` | Display uptime statistics for all services | Everyone |
| `/botuptime` | Display bot uptime and system information | Everyone |
| `/dailyreport` | Manually trigger daily status report | Administrator |
| `/dm-rm-rf` | Delete all bot DMs | Administrator |

### Command Deployment

```bash
# Validate environment first
node scripts/validate-bot-env.js

# Deploy all bot commands (guild-specific, instant)
node scripts/deploy-commands.js

# Force refresh (deletes old commands, re-registers)
node scripts/deploy-commands.js --force
```

Guild commands appear instantly. Global commands take up to 1 hour to propagate.

## WebSocket Events

The backend provides real-time updates via Socket.IO on the path `/8bp-rewards/socket.io`.

### Server-to-Client Events

| Event | Payload | Description |
|-------|---------|-------------|
| `vps-stats` | `{ cpu, memory, network }` | VPS metrics (every 1s) |
| `claim-progress` | `{ userId, step, status }` | Claim progress updates |
| `claim-complete` | `{ userId, result }` | Individual claim completed |
| `batch-complete` | `{ total, success, failed }` | Batch claim finished |

### Connection

The frontend connects automatically using `window.location.host`. Falls back to HTTP polling if WebSocket is unavailable.

```typescript
const socket = io({
  path: "/8bp-rewards/socket.io",
  transports: ["websocket", "polling"],
});
```

## Verification Bot Flow

1. User uploads screenshot to Discord verification channel
2. Bot processes image using OpenAI Vision API (or returns cached/mock data)
3. Bot extracts: level, rank name, unique ID, username
4. Bot assigns Discord role based on detected rank
5. Bot stores verification in database
6. Bot calls `/api/internal/verification/sync` to update registrations
7. Registration updated with `account_level`, `account_rank`, `verified_at`

### Verification Bot Environment

| Variable | Purpose |
|----------|---------|
| `VERIFICATION_MOCK_MODE` | Set to `true` to bypass OpenAI (testing) |
| `VERIFICATIONS_DIR` | Override image save path |
| `REWARDS_API_URL` | Backend URL for sync calls |

### Image Caching

Processed images are cached by SHA256 hash:
- In-memory cache during runtime
- Disk cache in `tmp/vision-cache/` (persists across restarts)
- Clear cache: `rm -rf services/verification-bot/tmp/vision-cache/*`

## Scheduler

Automated claims run 4 times daily at 00:00, 06:00, 12:00, and 18:00 UTC. Configured in `SchedulerService.ts`. Notifications are posted to the `SCHEDULER_CHANNEL_ID` Discord channel.

Manual triggers are available from the admin dashboard:
- Claim all users
- Claim single user (by ID)
- Test user quick claims (configured via `TEST_USERS` env variable)
