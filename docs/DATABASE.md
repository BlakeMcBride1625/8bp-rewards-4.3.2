# Database

Schema overview, migrations, backup/restore procedures, and performance tuning.

## Overview

The system uses a single unified PostgreSQL 14+ database (`8bp_rewards`) for all services, including the verification bot (previously a separate `accountchecker` database, now consolidated).

## Schema

### Core Tables

**`registrations`** - User registrations with 8 Ball Pool accounts

| Column | Type | Description |
|--------|------|-------------|
| eight_ball_pool_id | VARCHAR | Primary identifier (8BP account ID) |
| username | VARCHAR | 8BP account username (from registration or verification image) |
| discord_id | VARCHAR (UNIQUE) | Discord user ID |
| is_active | BOOLEAN | Whether the account is active |
| is_blocked | BOOLEAN | Whether the account is blocked |
| account_level | INTEGER | Account level (from verification) |
| account_rank | VARCHAR | Rank name (from verification) |
| verified_at | TIMESTAMP WITH TIME ZONE | When the account was last verified |
| created_at | TIMESTAMP | Registration timestamp |

**`claim_records`** - History of all claim attempts

| Column | Type | Description |
|--------|------|-------------|
| id | SERIAL | Primary key |
| eight_ball_pool_id | VARCHAR | User's 8BP ID |
| website_user_id | VARCHAR | Website user ID |
| status | VARCHAR | Claim result (success, failed, duplicate, etc.) |
| items_claimed | INTEGER | Number of items claimed |
| claimed_at | TIMESTAMP | When the claim was made |

**`log_entries`** - System logs and audit trail

| Column | Type | Description |
|--------|------|-------------|
| id | SERIAL | Primary key |
| level | VARCHAR | Log level (info, warn, error) |
| message | TEXT | Log message |
| timestamp | TIMESTAMP | When the log was created |
| metadata | JSONB | Additional context |

**`user_mappings`** - Mappings between 8BP IDs and website user IDs

| Column | Type | Description |
|--------|------|-------------|
| id | SERIAL | Primary key |
| eight_ball_pool_id | VARCHAR | 8BP account ID |
| website_user_id | VARCHAR | Website user ID |

**`invalid_users`** - Deregistered or invalid users

| Column | Type | Description |
|--------|------|-------------|
| id | SERIAL | Primary key |
| eight_ball_pool_id | VARCHAR | 8BP account ID |
| deregistration_reason | VARCHAR | Why the user was removed |
| source_module | VARCHAR | Which module triggered removal |

**`vps_codes`** - Multi-factor authentication codes for VPS access

| Column | Type | Description |
|--------|------|-------------|
| id | SERIAL | Primary key |
| user_id | VARCHAR | Discord user ID |
| discord_code | VARCHAR | 16-char hex code for Discord auth |
| telegram_code | VARCHAR | 16-char hex code for Telegram auth |
| email_code | VARCHAR | 6-digit PIN for email auth |
| expires_at | TIMESTAMP | Expiry time (5 minutes) |

### Verification Tables

These tables were migrated from the separate `accountchecker` database.

**`verifications`** - Verification records from the bot

**`verification_events`** - Audit log of verification attempts

**`screenshot_locks`** - Screenshot deduplication (prevents same image being processed twice)

**`blocked_users`** - Users blocked from the verification system

### Support Tables

**`support_tickets`** - User support tickets

**`ticket_messages`** - Messages within support tickets

**`ticket_attachments`** - File attachments on tickets

**`ticket_sequences`** - Ticket number sequences

## Initialisation

### Docker

```bash
docker-compose exec postgres psql -U admin -d 8bp_rewards -f /app/scripts/init-postgres.sql
```

### Host

```bash
# Create database
sudo -u postgres psql
CREATE DATABASE 8bp_rewards;
CREATE USER admin WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE 8bp_rewards TO admin;
\q

# Run init script
psql -U admin -d 8bp_rewards -f scripts/init-postgres.sql
```

## Migrations

Migration files are stored in `migrations/`. Run them against the database in order.

### Running Migrations

```bash
# Docker
docker cp migrations/<file>.sql 8bp-postgres:/tmp/
docker-compose exec postgres psql -U admin -d 8bp_rewards -f /tmp/<file>.sql

# Host
psql -U admin -d 8bp_rewards -f migrations/<file>.sql
```

### Key Migration Files

| File | Purpose |
|------|---------|
| `init-postgres.sql` | Initial schema creation (in scripts/) |
| `add_verification_fields.sql` | Adds verification columns to registrations |
| `add_validation_system_simple.sql` | Validation system tables |
| `add_vps_storage.sql` | VPS access code storage |
| `add_support_tickets.sql` | Support ticket system |
| `unified_database_migration.sql` | Creates verification tables in unified DB |
| `copy_verification_data.sql` | Copies data from old verification DB |

### Checking for Missing Tables

```bash
docker-compose exec postgres psql -U admin -d 8bp_rewards -c "\dt"
```

If tables are missing, run the relevant migration file.

## Backup and Restore

### Create Backup

```bash
# Docker
docker-compose exec postgres pg_dump -U admin 8bp_rewards > backup_$(date +%Y%m%d).sql

# Host
pg_dump -U admin 8bp_rewards > backup_$(date +%Y%m%d).sql
```

### Restore from Backup

```bash
# Docker
docker-compose exec -T postgres psql -U admin -d 8bp_rewards < backup.sql

# Host
psql -U admin -d 8bp_rewards < backup.sql
```

### Automated Backup (recommended)

Set up a cron job for daily backups:

```bash
0 3 * * * docker-compose -f /home/blake/8bp-rewards/docker-compose.yml exec -T postgres pg_dump -U admin 8bp_rewards > /home/blake/backups/8bp_$(date +\%Y\%m\%d).sql
```

## Performance

### Indexes

The following indexes should exist for optimal query performance:

```sql
CREATE INDEX IF NOT EXISTS idx_claim_records_user ON claim_records(eight_ball_pool_id);
CREATE INDEX IF NOT EXISTS idx_claim_records_date ON claim_records(claimed_at);
CREATE INDEX IF NOT EXISTS idx_registrations_active ON registrations(is_active) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_registrations_discord_id ON registrations(discord_id);
```

### Connection Pool

Configure via environment variables:

```env
POSTGRES_POOL_MAX=20
POSTGRES_POOL_MIN=5
POSTGRES_IDLE_TIMEOUT=30000
POSTGRES_CONNECTION_TIMEOUT=20000
POSTGRES_QUERY_TIMEOUT=30000
```

### Monitoring

```bash
# Check active connections
docker-compose exec postgres psql -U admin -d 8bp_rewards -c "SELECT count(*) FROM pg_stat_activity;"

# Check for locks
docker-compose exec postgres psql -U admin -d 8bp_rewards -c "SELECT * FROM pg_locks WHERE NOT granted;"

# Table sizes
docker-compose exec postgres psql -U admin -d 8bp_rewards -c "SELECT relname, pg_size_pretty(pg_total_relation_size(relid)) FROM pg_catalog.pg_statio_user_tables ORDER BY pg_total_relation_size(relid) DESC;"
```

### Maintenance

```bash
# Analyse tables (update query planner statistics)
docker-compose exec postgres psql -U admin -d 8bp_rewards -c "ANALYZE;"

# Vacuum (reclaim dead row space)
docker-compose exec postgres psql -U admin -d 8bp_rewards -c "VACUUM ANALYZE;"
```

## Troubleshooting

### Connection Refused

- Docker: ensure `POSTGRES_HOST=postgres` (not `localhost`)
- Host: ensure PostgreSQL is running (`systemctl status postgresql`)
- Check port is not blocked: `sudo lsof -i :5432`

### Tables Missing

```bash
# Check existing tables
docker-compose exec postgres psql -U admin -d 8bp_rewards -c "\dt"

# Re-run init if needed
docker-compose exec postgres psql -U admin -d 8bp_rewards -f /app/scripts/init-postgres.sql
```

### Database Slow or Locked

```bash
# Check connections
docker-compose exec postgres psql -U admin -d 8bp_rewards -c "SELECT count(*) FROM pg_stat_activity;"

# Kill stuck queries (use with caution)
docker-compose exec postgres psql -U admin -d 8bp_rewards -c "SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE state = 'active' AND query_start < NOW() - INTERVAL '5 minutes';"

# Restart as last resort
docker-compose restart postgres
```

## Consolidation History

The database was originally split between two PostgreSQL databases:
- `8bp_rewards` for the rewards system
- `accountchecker` for the verification bot

These were consolidated into a single `8bp_rewards` database to simplify management, eliminate cross-database queries, and provide a unified backup strategy. The verification bot's `VERIFICATION_DATABASE_URL` now points to the same `8bp_rewards` database. The old `accountchecker` database can be safely removed after confirming the unified system works correctly.
