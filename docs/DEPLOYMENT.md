# Deployment Guide

Complete guide for deploying GSM Store to production environments.

## Table of Contents

- [Deployment Overview](#deployment-overview)
- [Server Requirements](#server-requirements)
- [Pre-Deployment Checklist](#pre-deployment-checklist)
- [Deployment Methods](#deployment-methods)
- [Server Configuration](#server-configuration)
- [Database Setup](#database-setup)
- [SSL Certificate](#ssl-certificate)
- [Environment Configuration](#environment-configuration)
- [Monitoring and Maintenance](#monitoring-and-maintenance)
- [Troubleshooting](#troubleshooting)

## Deployment Overview

GSM Store can be deployed on various hosting platforms:

- **VPS/Dedicated Server** (Recommended) - DigitalOcean, Linode, AWS EC2
- **Shared Hosting** - With SSH and Composer support
- **Platform as a Service** - Laravel Forge, Ploi, Cloud66
- **Managed Laravel Hosting** - Laravel Cloud, ServerPilot

### Recommended Stack

- **OS**: Ubuntu 22.04 LTS
- **Web Server**: Nginx
- **PHP**: 8.2+ with FPM
- **Database**: MySQL 8.0 or MariaDB 10.6+
- **Cache**: Redis (optional but recommended)
- **Process Manager**: Supervisor (for queues)

## Server Requirements

### Minimum Requirements

- **CPU**: 2 cores
- **RAM**: 4 GB
- **Storage**: 20 GB SSD
- **Bandwidth**: 1 TB/month

### Recommended Requirements

- **CPU**: 4 cores
- **RAM**: 8 GB
- **Storage**: 50 GB SSD
- **Bandwidth**: 2 TB/month

### Software Requirements

#### PHP Extensions

- BCMath
- Ctype
- Fileinfo
- JSON
- Mbstring
- OpenSSL
- PDO
- PDO_MySQL
- Tokenizer
- XML
- GD or Imagick (for image processing)
- Zip
- cURL

#### Additional Software

- Composer
- Node.js 18+
- npm or yarn
- Git
- Supervisor (for queue workers)
- Redis (optional, for caching)

## Pre-Deployment Checklist

### Code Preparation

- [ ] All tests passing
- [ ] Code reviewed and approved
- [ ] No debug statements or console logs
- [ ] Environment-specific code handled properly
- [ ] Database migrations tested
- [ ] Assets built for production

### Security

- [ ] Secure `APP_KEY` generated
- [ ] Strong database passwords
- [ ] SSH keys configured
- [ ] Firewall rules configured
- [ ] SSL certificate ready
- [ ] `.env` file secured (not in version control)

### Configuration

- [ ] Production environment variables set
- [ ] Database connection configured
- [ ] Mail server configured
- [ ] File storage configured
- [ ] Queue driver configured
- [ ] Cache driver configured

### Backup

- [ ] Database backup strategy planned
- [ ] File backup strategy planned
- [ ] Backup restoration tested

## Deployment Methods

### Method 1: Manual Deployment (Ubuntu + Nginx)

#### Step 1: Set Up Server

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install required packages
sudo apt install -y software-properties-common

# Add PHP repository
sudo add-apt-repository ppa:ondrej/php -y
sudo apt update

# Install PHP and extensions
sudo apt install -y php8.2-fpm php8.2-cli php8.2-common php8.2-mysql \
  php8.2-mbstring php8.2-xml php8.2-bcmath php8.2-curl php8.2-zip \
  php8.2-gd php8.2-intl php8.2-imagick

# Install Nginx
sudo apt install -y nginx

# Install MySQL
sudo apt install -y mysql-server

# Install Composer
curl -sS https://getcomposer.org/installer | php
sudo mv composer.phar /usr/local/bin/composer

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install Redis (optional)
sudo apt install -y redis-server

# Install Supervisor
sudo apt install -y supervisor
```

#### Step 2: Create Application User

```bash
# Create dedicated user
sudo useradd -m -s /bin/bash gsmstore
sudo usermod -aG www-data gsmstore

# Create application directory
sudo mkdir -p /var/www/gsmstore
sudo chown gsmstore:www-data /var/www/gsmstore
```

#### Step 3: Deploy Application

```bash
# Switch to application user
sudo su - gsmstore

# Clone repository
cd /var/www/gsmstore
git clone https://github.com/your-repo/gsmstore-web.git .

# Install PHP dependencies
composer install --no-dev --optimize-autoloader

# Install JavaScript dependencies
npm install

# Build frontend assets
npm run build

# Set up environment
cp .env.example .env
nano .env  # Edit configuration

# Generate application key
php artisan key:generate

# Create storage link
php artisan storage:link

# Set permissions
chmod -R 775 storage bootstrap/cache
```

#### Step 4: Configure Nginx

```bash
# Create Nginx configuration
sudo nano /etc/nginx/sites-available/gsmstore
```

Add the following configuration:

```nginx
server {
    listen 80;
    listen [::]:80;
    server_name yourdomain.com www.yourdomain.com;
    root /var/www/gsmstore/public;

    add_header X-Frame-Options "SAMEORIGIN";
    add_header X-Content-Type-Options "nosniff";

    index index.php;

    charset utf-8;

    # Increase max upload size
    client_max_body_size 20M;

    location / {
        try_files $uri $uri/ /index.php?$query_string;
    }

    location = /favicon.ico { access_log off; log_not_found off; }
    location = /robots.txt  { access_log off; log_not_found off; }

    error_page 404 /index.php;

    location ~ \.php$ {
        fastcgi_pass unix:/var/run/php/php8.2-fpm.sock;
        fastcgi_param SCRIPT_FILENAME $realpath_root$fastcgi_script_name;
        include fastcgi_params;
        fastcgi_hide_header X-Powered-By;
    }

    location ~ /\.(?!well-known).* {
        deny all;
    }

    # Cache static assets
    location ~* \.(jpg|jpeg|png|gif|ico|css|js|svg|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

Enable the site:

```bash
# Create symbolic link
sudo ln -s /etc/nginx/sites-available/gsmstore /etc/nginx/sites-enabled/

# Remove default site
sudo rm /etc/nginx/sites-enabled/default

# Test configuration
sudo nginx -t

# Reload Nginx
sudo systemctl reload nginx
```

#### Step 5: Set Up Database

```bash
# Secure MySQL installation
sudo mysql_secure_installation

# Create database and user
sudo mysql -u root -p
```

```sql
CREATE DATABASE gsmstore_production CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'gsmstore_user'@'localhost' IDENTIFIED BY 'secure_password_here';
GRANT ALL PRIVILEGES ON gsmstore_production.* TO 'gsmstore_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

#### Step 6: Run Migrations

```bash
# As gsmstore user
cd /var/www/gsmstore

# Run migrations
php artisan migrate --force

# Seed database (if needed)
php artisan db:seed --force
```

#### Step 7: Optimize Laravel

```bash
# Cache configuration
php artisan config:cache

# Cache routes
php artisan route:cache

# Cache views
php artisan view:cache

# Optimize autoloader
composer dump-autoload --optimize
```

#### Step 8: Set Up Queue Workers

Create Supervisor configuration:

```bash
sudo nano /etc/supervisor/conf.d/gsmstore-worker.conf
```

Add:

```ini
[program:gsmstore-worker]
process_name=%(program_name)s_%(process_num)02d
command=php /var/www/gsmstore/artisan queue:work --sleep=3 --tries=3 --max-time=3600
autostart=true
autorestart=true
stopasgroup=true
killasgroup=true
user=gsmstore
numprocs=2
redirect_stderr=true
stdout_logfile=/var/www/gsmstore/storage/logs/worker.log
stopwaitsecs=3600
```

Start the worker:

```bash
sudo supervisorctl reread
sudo supervisorctl update
sudo supervisorctl start gsmstore-worker:*
```

### Method 2: Laravel Forge

Laravel Forge simplifies deployment:

1. **Create Server** on Forge
2. **Connect Repository** (GitHub/GitLab/Bitbucket)
3. **Create Site** with domain name
4. **Configure Environment** variables
5. **Enable Quick Deploy** for automatic deployments
6. **Install SSL** certificate (Let's Encrypt)
7. **Configure Queue Workers**
8. **Set up Scheduled Tasks**

### Method 3: Docker Deployment

Create `docker-compose.yml`:

```yaml
version: '3.8'

services:
  app:
    build:
      context: .
      dockerfile: Dockerfile
    container_name: gsmstore-app
    restart: unless-stopped
    working_dir: /var/www
    volumes:
      - ./:/var/www
    networks:
      - gsmstore-network
    depends_on:
      - db
      - redis

  nginx:
    image: nginx:alpine
    container_name: gsmstore-nginx
    restart: unless-stopped
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./:/var/www
      - ./docker/nginx/conf.d:/etc/nginx/conf.d
      - ./docker/nginx/ssl:/etc/nginx/ssl
    networks:
      - gsmstore-network
    depends_on:
      - app

  db:
    image: mysql:8.0
    container_name: gsmstore-db
    restart: unless-stopped
    environment:
      MYSQL_DATABASE: gsmstore
      MYSQL_ROOT_PASSWORD: root_password
      MYSQL_USER: gsmstore_user
      MYSQL_PASSWORD: db_password
    volumes:
      - dbdata:/var/lib/mysql
    networks:
      - gsmstore-network

  redis:
    image: redis:alpine
    container_name: gsmstore-redis
    restart: unless-stopped
    networks:
      - gsmstore-network

networks:
  gsmstore-network:
    driver: bridge

volumes:
  dbdata:
```

Deploy with Docker:

```bash
# Build and start containers
docker-compose up -d

# Run migrations
docker-compose exec app php artisan migrate --force

# Cache configuration
docker-compose exec app php artisan config:cache
```

## Server Configuration

### PHP Configuration

Edit `/etc/php/8.2/fpm/php.ini`:

```ini
memory_limit = 256M
upload_max_filesize = 20M
post_max_size = 20M
max_execution_time = 300
date.timezone = Asia/Manila
opcache.enable = 1
opcache.memory_consumption = 128
opcache.interned_strings_buffer = 8
opcache.max_accelerated_files = 10000
opcache.revalidate_freq = 2
```

Restart PHP-FPM:

```bash
sudo systemctl restart php8.2-fpm
```

### MySQL Configuration

Edit `/etc/mysql/mysql.conf.d/mysqld.cnf`:

```ini
[mysqld]
max_connections = 200
innodb_buffer_pool_size = 2G
innodb_log_file_size = 256M
query_cache_size = 0
query_cache_type = 0
```

Restart MySQL:

```bash
sudo systemctl restart mysql
```

### Firewall Configuration

```bash
# Allow SSH
sudo ufw allow 22/tcp

# Allow HTTP
sudo ufw allow 80/tcp

# Allow HTTPS
sudo ufw allow 443/tcp

# Enable firewall
sudo ufw enable

# Check status
sudo ufw status
```

## SSL Certificate

### Using Let's Encrypt (Certbot)

```bash
# Install Certbot
sudo apt install -y certbot python3-certbot-nginx

# Obtain certificate
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com

# Auto-renewal (automatically configured)
sudo certbot renew --dry-run
```

### Manual SSL Certificate

If you have your own SSL certificate:

```bash
# Copy certificate files
sudo cp certificate.crt /etc/nginx/ssl/
sudo cp private.key /etc/nginx/ssl/
sudo cp ca_bundle.crt /etc/nginx/ssl/

# Update Nginx configuration
sudo nano /etc/nginx/sites-available/gsmstore
```

Add SSL configuration:

```nginx
server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name yourdomain.com www.yourdomain.com;

    ssl_certificate /etc/nginx/ssl/certificate.crt;
    ssl_certificate_key /etc/nginx/ssl/private.key;
    ssl_trusted_certificate /etc/nginx/ssl/ca_bundle.crt;

    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;

    # ... rest of configuration
}

# Redirect HTTP to HTTPS
server {
    listen 80;
    listen [::]:80;
    server_name yourdomain.com www.yourdomain.com;
    return 301 https://$server_name$request_uri;
}
```

## Environment Configuration

Production `.env` file:

```env
APP_NAME="GSM Store"
APP_ENV=production
APP_KEY=base64:YOUR_GENERATED_KEY_HERE
APP_DEBUG=false
APP_URL=https://yourdomain.com

LOG_CHANNEL=stack
LOG_DEPRECATIONS_CHANNEL=null
LOG_LEVEL=error

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=gsmstore_production
DB_USERNAME=gsmstore_user
DB_PASSWORD=secure_password_here

BROADCAST_DRIVER=log
CACHE_DRIVER=redis
FILESYSTEM_DISK=local
QUEUE_CONNECTION=redis
SESSION_DRIVER=redis
SESSION_LIFETIME=120

REDIS_HOST=127.0.0.1
REDIS_PASSWORD=null
REDIS_PORT=6379

MAIL_MAILER=smtp
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=your_email@gmail.com
MAIL_PASSWORD=your_app_password
MAIL_ENCRYPTION=tls
MAIL_FROM_ADDRESS=noreply@yourdomain.com
MAIL_FROM_NAME="${APP_NAME}"
```

## Monitoring and Maintenance

### Log Monitoring

```bash
# View Laravel logs
tail -f /var/www/gsmstore/storage/logs/laravel.log

# View Nginx access logs
tail -f /var/log/nginx/access.log

# View Nginx error logs
tail -f /var/log/nginx/error.log

# View PHP-FPM logs
tail -f /var/log/php8.2-fpm.log
```

### Database Backup

Create backup script `/home/gsmstore/backup.sh`:

```bash
#!/bin/bash

BACKUP_DIR="/home/gsmstore/backups"
DATE=$(date +%Y%m%d_%H%M%S)
DB_NAME="gsmstore_production"
DB_USER="gsmstore_user"
DB_PASS="secure_password_here"

mkdir -p $BACKUP_DIR

# Backup database
mysqldump -u$DB_USER -p$DB_PASS $DB_NAME | gzip > $BACKUP_DIR/db_$DATE.sql.gz

# Backup files
tar -czf $BACKUP_DIR/files_$DATE.tar.gz /var/www/gsmstore/storage/app

# Remove old backups (keep last 7 days)
find $BACKUP_DIR -name "*.gz" -mtime +7 -delete

echo "Backup completed: $DATE"
```

Make it executable and schedule:

```bash
chmod +x /home/gsmstore/backup.sh

# Add to crontab
crontab -e
```

Add:

```cron
# Daily backup at 2 AM
0 2 * * * /home/gsmstore/backup.sh >> /home/gsmstore/backup.log 2>&1
```

### Scheduled Tasks

Laravel scheduler in crontab:

```bash
# Edit crontab for gsmstore user
sudo crontab -u gsmstore -e
```

Add:

```cron
* * * * * cd /var/www/gsmstore && php artisan schedule:run >> /dev/null 2>&1
```

### Performance Monitoring

Install monitoring tools:

```bash
# Install htop
sudo apt install -y htop

# Install monitoring tools
sudo apt install -y netdata
```

Access Netdata dashboard at `http://your-server-ip:19999`

## Troubleshooting

### Application Errors

**Issue**: 500 Internal Server Error

**Solution**:
```bash
# Check Laravel logs
tail -100 /var/www/gsmstore/storage/logs/laravel.log

# Check Nginx error log
sudo tail -100 /var/log/nginx/error.log

# Check PHP-FPM log
sudo tail -100 /var/log/php8.2-fpm.log

# Clear cache
php artisan cache:clear
php artisan config:clear
php artisan route:clear
php artisan view:clear
```

### Permission Issues

```bash
# Fix permissions
sudo chown -R gsmstore:www-data /var/www/gsmstore
sudo chmod -R 775 /var/www/gsmstore/storage
sudo chmod -R 775 /var/www/gsmstore/bootstrap/cache
```

### Database Connection Issues

```bash
# Test MySQL connection
mysql -u gsmstore_user -p gsmstore_production

# Check MySQL status
sudo systemctl status mysql

# Restart MySQL
sudo systemctl restart mysql
```

### Queue Not Processing

```bash
# Check Supervisor status
sudo supervisorctl status

# Restart workers
sudo supervisorctl restart gsmstore-worker:*

# Check worker logs
tail -f /var/www/gsmstore/storage/logs/worker.log
```

### High Memory Usage

```bash
# Check memory usage
free -h

# Identify processes
ps aux --sort=-%mem | head -10

# Restart services
sudo systemctl restart php8.2-fpm
sudo systemctl restart nginx
```

## Rollback Procedure

If deployment fails:

```bash
# Switch to previous version
cd /var/www/gsmstore
git checkout previous-stable-tag

# Reinstall dependencies
composer install --no-dev --optimize-autoloader
npm install && npm run build

# Rollback migrations (if needed)
php artisan migrate:rollback

# Clear and recache
php artisan cache:clear
php artisan config:cache
php artisan route:cache
php artisan view:cache

# Restart services
sudo systemctl restart php8.2-fpm
sudo supervisorctl restart gsmstore-worker:*
```

## Zero-Downtime Deployment

For production environments, use deployment tools like:

- **Laravel Envoyer** - Official Laravel deployment service
- **Deployer** - PHP deployment tool
- **GitHub Actions** - CI/CD automation
- **GitLab CI/CD** - Built-in CI/CD

---

**Last Updated**: May 5, 2026
