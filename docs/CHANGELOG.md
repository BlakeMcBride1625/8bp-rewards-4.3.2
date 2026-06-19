# Changelog

History of major changes, migrations, and system updates.

## Database Consolidation (December 2025)

Merged the verification database (`accountchecker`) into the unified rewards database (`8bp_rewards`).

**Changes:**
- Created verification tables (`verifications`, `verification_events`, `screenshot_locks`, `blocked_users`) in the rewards database
- Copied all existing verification data
- Updated `VERIFICATION_DATABASE_URL` to point to unified database
- Verification bot restarted and confirmed operational on unified DB

**Benefits:** Single database to manage, backup, and maintain. No cross-database queries required.

**Migration files:** `unified_database_migration.sql`, `copy_verification_data.sql`

## Username and Role System Update (December 2025)

Implemented proper username handling and role detection across the system.

**Backend changes:**
- Created `backend/src/utils/roles.ts` for role detection (Owner > Admin > Member)
- Leaderboard uses `INNER JOIN` on registrations, filters for non-null usernames
- User dashboard no longer uses fallback usernames
- Verification sync always updates `registrations.username` when detected from image
- Auth status endpoint now returns role

**Frontend changes:**
- Role displayed dynamically in navbar (Owner/Admin/Member)
- Leaderboard and user dashboard use `user_id` (the 8BP username)
- Removed all fallback username logic

**Rules established:**
- Username from verification image always takes precedence
- `user_id` is always the 8BP account username
- No Discord usernames or device names used for display

## Slash Command Fixes (30 November 2025)

Fixed slash command execution errors across all three Discord bots.

**Main Bot fixes:**
- Removed unnecessary command deletion before re-registration
- Fixed error handling (checks `interaction.replied` and `interaction.deferred`)
- Increased command timeout from 15s to 30s
- Enhanced error logging

**Verification Bot fixes:**
- Fixed dual registration (guild + global) causing rate limits
- Consistent environment variable naming

**Status Bot fixes:**
- Moved command registration into `ready` event handler (was using fragile setTimeout)
- Added retry logic for failed registrations

**New scripts created:**
- `scripts/deploy-commands.js` - Universal deployment for all three bots
- `scripts/validate-bot-env.js` - Environment variable validation

**Result:** 24 commands deployed (14 Main + 5 Verification + 5 Status).

## Verification Bot Fixes (November 2025)

Fixed multiple issues with the verification bot pipeline.

**Issues resolved:**
- Discord embed not displaying extracted fields (rank, level, username)
- Verification images not being saved to disk or appearing on dashboards
- API sync silently failing without confirmation
- OpenAI credits consumed unnecessarily during testing

**Improvements:**
- Added mock mode (`VERIFICATION_MOCK_MODE=true`) to bypass OpenAI during testing
- Added SHA256-based image caching (memory and disk) to prevent duplicate API calls
- Enhanced logging throughout the verification pipeline
- Added directory writability checks and file size verification for image saving
- Added request/response logging for API sync calls

## Verification System Integration (23 November 2025)

Migrated the standalone 8 Ball Pool Account Verification project into the rewards system.

**What was integrated:**
- Verification bot source code moved to `services/verification-bot/`
- Prisma schema and database configuration
- Integration services: `VerificationSyncService.ts`, `verification.ts` route
- Docker configuration with dedicated Dockerfile
- All assets moved to `assets/images/`

**Database additions to registrations table:**
- `account_level` (INTEGER)
- `account_rank` (VARCHAR)
- `verified_at` (TIMESTAMP WITH TIME ZONE)
- `discord_id` (VARCHAR, UNIQUE)

**Old system shutdown:**
- Stopped and removed: portal-service, 8bp-verification, bot-db containers
- Old Docker network removed
- Project archived to `archive/verification-system-merged-20251123/`

## Documentation Reorganisation (30 November 2025)

Moved all documentation files from root directory into `/docs/`:
- `DEPLOYMENT_CHECKLIST.md`, `REMAINING_FIXES.md`, `SLASH_COMMANDS_FIX_SUMMARY.md`, `VERIFICATION_BOT_FIXES.md`, `README_ORGANIZATION.md`
- Moved `scripts/README.md` to `docs/SCRIPTS.md`
- Moved `discord-status-bot/README.md` to `docs/STATUS_BOT.md`
- Converted all files to UK English spelling
- Updated all internal links

## Environment Variable Additions (November 2025)

New environment variables added to support system improvements:

- Heartbeat system: `HEARTBEAT_URL`, `HEARTBEAT_INTERVAL_MS`, `HEARTBEAT_TTL_MS`, `DISABLE_HEARTBEAT`
- Session management: `SESSION_SECRET`
- Database pool: `POSTGRES_POOL_MAX`, `POSTGRES_POOL_MIN`, `POSTGRES_IDLE_TIMEOUT`, etc.
- Service alerts: `ALERTS_CHANNEL_ID`, `SERVICE_ALERT_EMAIL`, `SERVICE_ALERT_DISCORD_USER_ID`
- Claimer: `CHROMIUM_PATH`, `CHROME_BIN`, `SERVICE_NAME`
- Public: `FAQ_URL`

## Known Issues

**Discord avatar toggle:** The toggle for showing Discord profile pictures on the user dashboard may not display correctly. Requires investigation of `discord_avatar_hash` population during OAuth login and avatar URL formatting.
