# Deployment Guide

Docker deployment, Cloudflare tunnel configuration, production checklist, and monitoring setup.

## Docker Deployment (Recommended)

### Services

The `docker-compose.yml` orchestrates the following services:

| Service | Container | Purpose |
|---------|-----------|---------|
| postgres | 8bp-postgres | PostgreSQL database |
| backend | 8bp-backend | Express API + serves frontend build |
| discord-api | 8bp-discord-api | Main Discord bot |
| claimer | 8bp-claimer | Automated claiming service |
| verification-bot | 8bp-verification-bot | Screenshot verification |
| status-bot | 8bp-status-bot | Service health monitoring |

### Build and Start

```bash
# Build all containers
docker-compose build

# Start all services
docker-compose up -d

# Check status
docker-compose ps

# View logs
docker-compose logs -f

# Stop all services
docker-compose down

# Rebuild after code changes
docker-compose up -d --build
```

### Initialise Database

```bash
docker-compose exec postgres psql -U admin -d 8bp_rewards -f /app/scripts/init-postgres.sql
```

### Docker Network

- All services communicate on a Docker bridge network
- Internal communication uses service names as hostnames
- Database host from within Docker: `postgres`
- Backend host from within Docker: `backend:2600`

### Volume Mounts

- `postgres_data` - Database persistence
- `./logs` - Application logs
- `./screenshots` - Claim screenshots
- `./services/verification-bot/verifications` - Verification images

### Environment for Docker

```env
NODE_ENV=production
POSTGRES_HOST=postgres
DISCORD_BOT_SERVICE_URL=http://discord-api:2700
REWARDS_API_URL=http://backend:2600
```

## Host Deployment (Alternative)

For running directly on the host without Docker.

### Install PostgreSQL

```bash
sudo apt-get update
sudo apt-get install postgresql postgresql-contrib
sudo systemctl start postgresql && sudo systemctl enable postgresql

sudo -u postgres psql
CREATE DATABASE 8bp_rewards;
CREATE USER admin WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE 8bp_rewards TO admin;
\q
```

### Build and Start

```bash
npm install
cd frontend && npm install && npm run build && cd ..
npm run build:backend
npm start
```

### Process Management

Use PM2 or systemd for process management:

```bash
# Using the provided start script
./scripts/system/start-system.sh

# Or with systemd (create service files as needed)
sudo systemctl start 8bp-rewards-backend
```

### Environment for Host

```env
NODE_ENV=production
POSTGRES_HOST=localhost
```

## Cloudflare Tunnel

Provides secure HTTPS access without exposing ports or configuring firewalls.

### Quick Setup

```bash
./scripts/cloudflare/quick-tunnel-setup.sh
```

### Manual Setup

1. Install cloudflared:
   ```bash
   wget -q https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-amd64.deb
   sudo dpkg -i cloudflared-linux-amd64.deb
   ```

2. Authenticate and create tunnel:
   ```bash
   cloudflared tunnel login
   cloudflared tunnel create 8bp-rewards-tunnel
   cloudflared tunnel route dns 8bp-rewards-tunnel yourdomain.com
   ```

3. Configure (`~/.cloudflared/config.yml`):
   ```yaml
   tunnel: 8bp-rewards-tunnel
   credentials-file: /home/user/.cloudflared/TUNNEL_UUID.json

   ingress:
     - hostname: yourdomain.com
       service: http://localhost:2600
       originRequest:
         httpHostHeader: yourdomain.com
     - service: http_status:404
   ```

4. Create systemd service:
   ```bash
   sudo tee /etc/systemd/system/cloudflared-tunnel.service > /dev/null <<EOF
   [Unit]
   Description=Cloudflare Tunnel
   After=network.target

   [Service]
   Type=simple
   User=$USER
   ExecStart=/usr/bin/cloudflared tunnel --config $HOME/.cloudflared/config.yml run
   Restart=always

   [Install]
   WantedBy=multi-user.target
   EOF

   sudo systemctl enable cloudflared-tunnel
   sudo systemctl start cloudflared-tunnel
   ```

### Tunnel Management

```bash
sudo systemctl status cloudflared-tunnel
sudo journalctl -u cloudflared-tunnel -f
cloudflared tunnel list
```

## Firewall Configuration

If not using Cloudflare Tunnel:

```bash
sudo ufw allow 22/tcp     # SSH
sudo ufw allow 2600/tcp   # Backend API
sudo ufw enable
```

## Production Checklist

### Before Deployment

- [ ] All code committed and pushed
- [ ] `.env` file created with production values
- [ ] `NODE_ENV=production` set
- [ ] Strong secrets generated for `JWT_SECRET` and `SESSION_SECRET`
- [ ] Discord OAuth redirect URI configured for production domain
- [ ] All credentials secure (not in git)
- [ ] Docker installed and user in docker group

### During Deployment

- [ ] Clone repository on server
- [ ] Copy and configure `.env` file
- [ ] Build containers or install dependencies
- [ ] Initialise database with `init-postgres.sql`
- [ ] Run any pending migrations
- [ ] Start services
- [ ] Verify all containers running

### Post-Deployment Verification

- [ ] Website accessible at public URL
- [ ] Discord OAuth login works
- [ ] Admin dashboard accessible (authorised users only)
- [ ] Discord bot online and responding to commands
- [ ] Automated claimer scheduled correctly
- [ ] Email system functional (if configured)
- [ ] VPS Monitor accessible (if configured)
- [ ] Cloudflare tunnel active (if using)

### Security Verification

- [ ] `.env` file not in git
- [ ] Development bypass disabled (`NODE_ENV=production`)
- [ ] Docker volumes configured for data persistence
- [ ] Firewall configured (if not using tunnel)
- [ ] Database credentials are strong

## Monitoring and Alerts

### Health Check Endpoints

| Endpoint | Purpose |
|----------|---------|
| `/health` | Basic health check |
| `/api/status` | Detailed system status |
| `/api/status/database` | Database connection status |

### Status Bot Monitoring

The status bot automatically monitors services defined by `BOT2_*_URL` environment variables:

```env
BOT2_CHECK_INTERVAL=5              # Check every 5 minutes
BOT2_DAILY_REPORT_INTERVAL=24     # Daily report every 24 hours
BOT2_NOTIFY_RESTORE=true           # Alert when services recover
BOT2_WEBSITE_URL=https://yourwebsite.com
BOT2_API_MAIN_URL=https://api.yourwebsite.com
BOT2_BACKEND_URL=https://backend.yourwebsite.com
```

Service status levels:
- Online: successful response with < 5s latency
- Slow: successful response with > 5s latency or 4xx errors
- Offline: failed requests, timeouts, or 5xx errors

### Service Alert System

Alerts are sent via email and Discord DM when services go down.

```env
SERVICE_ALERT_EMAIL=your-email@example.com
SYSTEM_ALERT_EMAIL=system-email@example.com
SERVICE_ALERT_DISCORD_USER_ID=your_discord_user_id
SERVICE_ALERT_MAIL_FROM=system-services@yourdomain.com
```

Testing alerts:

```bash
npx ts-node scripts/send-service-alert.ts "test-container:Test Service"
```

The health check script runs every 5 minutes via cron and sends alerts when services fail:

```bash
# Set up monitoring cron job
bash scripts/setup-service-monitor.sh

# Manual health check
./scripts/check-services.sh
```

### Log Monitoring

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f claimer

# Filter by keyword
docker-compose logs backend | grep -i error

# Tail recent logs
docker-compose logs -f --tail=100
```

## Maintenance

### Updating

```bash
git pull
docker-compose up -d --build
```

### Restarting Services

```bash
# Single service
docker-compose restart backend

# Full restart
docker-compose down && docker-compose up -d

# Rebuild and restart
docker-compose up -d --build backend
```

### Database Backup

```bash
# Create backup
docker-compose exec postgres pg_dump -U admin 8bp_rewards > backup_$(date +%Y%m%d).sql

# Restore from backup
docker-compose exec -T postgres psql -U admin -d 8bp_rewards < backup.sql
```

## Recovery

### Full System Restart

```bash
docker-compose down
docker-compose up -d --build
```

### Reset with Data Loss (emergency only)

```bash
docker-compose down -v    # WARNING: deletes all data
docker-compose up -d --build
# Re-run database init
docker-compose exec postgres psql -U admin -d 8bp_rewards -f /app/scripts/init-postgres.sql
```
