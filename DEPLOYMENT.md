# Deployment Guide - Ko-Fi Creator Platform

## Prerequisites

- VPS with Docker and Docker Compose installed
- Domain name with DNS configured
- SSL certificates (Let's Encrypt recommended)
- Environment variables configured

## Production Deployment

### 1. Prepare VPS

```bash
# SSH into VPS
ssh root@your-vps-ip

# Update system
apt update && apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh

# Install Docker Compose
curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
chmod +x /usr/local/bin/docker-compose

# Create app directory
mkdir -p /app/ko-fi-platform
cd /app/ko-fi-platform
```

### 2. Clone Repository

```bash
git clone https://github.com/your-org/ko-fi-platform.git .
```

### 3. Configure Environment

```bash
# Copy environment template
cp .env.example .env

# Edit with production values
nano .env
```

**Critical Production Settings:**
```env
NODE_ENV=production
JWT_SECRET=<generate-strong-secret>
JWT_REFRESH_SECRET=<generate-strong-secret>
ENCRYPTION_KEY=<generate-strong-secret>
STRIPE_SECRET_KEY=<your-stripe-key>
SENDGRID_API_KEY=<your-sendgrid-key>
AWS_ACCESS_KEY_ID=<your-aws-key>
AWS_SECRET_ACCESS_KEY=<your-aws-secret>
FRONTEND_ORIGIN=https://your-domain.com
```

### 4. Setup SSL Certificates

```bash
# Using Let's Encrypt with Certbot
apt install certbot python3-certbot-nginx -y

certbot certonly --standalone -d your-domain.com -d www.your-domain.com

# Copy certificates to nginx directory
mkdir -p nginx/ssl
cp /etc/letsencrypt/live/your-domain.com/fullchain.pem nginx/ssl/cert.pem
cp /etc/letsencrypt/live/your-domain.com/privkey.pem nginx/ssl/key.pem
```

### 5. Start Services

```bash
# Build images
docker-compose build

# Start services
docker-compose up -d

# Check status
docker-compose ps

# View logs
docker-compose logs -f
```

### 6. Initialize Database

```bash
# Run migrations
docker-compose exec backend npm run migrate

# Seed initial data
docker-compose exec backend npm run seed
```

### 7. Verify Deployment

```bash
# Check health endpoint
curl https://your-domain.com/health

# Check API
curl https://your-domain.com/api/v1/health

# Check frontend
curl https://your-domain.com/
```

## Monitoring

### Health Checks

```bash
# Backend health
curl http://localhost:3000/health

# Database
docker exec ko-fi-postgres psql -U kofi -d kofi_db -c "SELECT 1"

# Redis
docker exec ko-fi-redis redis-cli ping

# RabbitMQ
docker exec ko-fi-rabbitmq rabbitmq-diagnostics ping
```

### Logs

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f worker

# Last 100 lines
docker-compose logs --tail=100 backend
```

### Resource Usage

```bash
# CPU and memory
docker stats

# Disk usage
df -h
du -sh /app/ko-fi-platform
```

## Backup & Recovery

### Database Backup

```bash
# Create backup
docker exec ko-fi-postgres pg_dump -U kofi kofi_db > backup.sql

# Restore backup
docker exec -i ko-fi-postgres psql -U kofi kofi_db < backup.sql

# Automated daily backup
0 2 * * * docker exec ko-fi-postgres pg_dump -U kofi kofi_db > /backups/kofi_$(date +\%Y\%m\%d).sql
```

### Volume Backup

```bash
# Backup volumes
docker run --rm -v ko-fi-platform_postgres_data:/data -v /backups:/backup alpine tar czf /backup/postgres_data.tar.gz -C /data .

# Restore volumes
docker run --rm -v ko-fi-platform_postgres_data:/data -v /backups:/backup alpine tar xzf /backup/postgres_data.tar.gz -C /data
```

## Scaling

### Horizontal Scaling

```bash
# Scale backend to 3 instances
docker-compose up -d --scale backend=3

# Scale worker to 5 instances
docker-compose up -d --scale worker=5
```

### Load Balancing

Update `nginx.conf` to distribute traffic:

```nginx
upstream backend {
    least_conn;
    server backend:3000;
    server backend:3001;
    server backend:3002;
}
```

## Updates & Maintenance

### Update Application

```bash
# Pull latest code
git pull origin main

# Rebuild images
docker-compose build

# Restart services
docker-compose up -d

# Run migrations if needed
docker-compose exec backend npm run migrate
```

### Update Dependencies

```bash
# Backend
docker-compose exec backend npm update

# Frontend
docker-compose exec frontend npm update

# Worker
docker-compose exec worker npm update

# Rebuild and restart
docker-compose build
docker-compose up -d
```

### Database Maintenance

```bash
# Vacuum database
docker exec ko-fi-postgres psql -U kofi kofi_db -c "VACUUM ANALYZE"

# Check database size
docker exec ko-fi-postgres psql -U kofi kofi_db -c "SELECT pg_size_pretty(pg_database_size('kofi_db'))"

# List tables and sizes
docker exec ko-fi-postgres psql -U kofi kofi_db -c "SELECT schemaname, tablename, pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) FROM pg_tables ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC"
```

## Troubleshooting

### Service Won't Start

```bash
# Check logs
docker-compose logs backend

# Restart service
docker-compose restart backend

# Rebuild and restart
docker-compose build backend
docker-compose up -d backend
```

### Database Connection Issues

```bash
# Check PostgreSQL
docker exec ko-fi-postgres pg_isready

# Check connection string
echo $DATABASE_URL

# Test connection
docker exec ko-fi-postgres psql -U kofi -d kofi_db -c "SELECT 1"
```

### Out of Disk Space

```bash
# Check disk usage
df -h

# Clean up Docker
docker system prune -a

# Remove old logs
docker-compose logs --tail=0 -f > /dev/null
```

### High Memory Usage

```bash
# Check memory usage
docker stats

# Restart services
docker-compose restart

# Increase memory limit in docker-compose.yml
# Add: mem_limit: 2g
```

## Security

### Firewall Configuration

```bash
# Allow SSH
ufw allow 22/tcp

# Allow HTTP
ufw allow 80/tcp

# Allow HTTPS
ufw allow 443/tcp

# Enable firewall
ufw enable
```

### SSL Certificate Renewal

```bash
# Automatic renewal with cron
0 0 1 * * certbot renew --quiet && docker-compose restart nginx

# Manual renewal
certbot renew
```

### Secrets Management

```bash
# Use environment variables
export JWT_SECRET=$(openssl rand -base64 32)
export ENCRYPTION_KEY=$(openssl rand -base64 32)

# Store in .env (never commit)
echo "JWT_SECRET=$JWT_SECRET" >> .env
```

## Performance Optimization

### Enable Caching

```bash
# Redis cache for dashboard stats
# Already configured in backend

# Browser caching in nginx
# Already configured in nginx.conf
```

### Database Optimization

```bash
# Add indexes
docker exec ko-fi-postgres psql -U kofi kofi_db -c "CREATE INDEX idx_user_email ON users(email)"

# Analyze query performance
EXPLAIN ANALYZE SELECT * FROM users WHERE email = 'test@example.com';
```

### CDN Configuration

```bash
# Configure CloudFlare or similar
# Point DNS to CDN
# CDN points to your Nginx
```

## Disaster Recovery

### Automated Backups

```bash
# Create backup script
cat > /app/backup.sh << 'EOF'
#!/bin/bash
BACKUP_DIR="/backups/$(date +%Y%m%d)"
mkdir -p $BACKUP_DIR

# Database backup
docker exec ko-fi-postgres pg_dump -U kofi kofi_db | gzip > $BACKUP_DIR/db.sql.gz

# Keep only last 30 days
find /backups -type d -mtime +30 -exec rm -rf {} \;
EOF

chmod +x /app/backup.sh

# Schedule daily backup
0 2 * * * /app/backup.sh
```

### Restore from Backup

```bash
# Stop services
docker-compose down

# Restore database
gunzip < /backups/20240101/db.sql.gz | docker exec -i ko-fi-postgres psql -U kofi kofi_db

# Start services
docker-compose up -d
```

## Support

For deployment issues, check:
1. Docker logs: `docker-compose logs`
2. Application logs: Check `/var/log/`
3. System resources: `docker stats`
4. Network connectivity: `curl http://localhost:3000/health`
