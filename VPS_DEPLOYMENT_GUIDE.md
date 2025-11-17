# 🚀 Complete VPS Deployment Guide for Habit Tracker

This guide will help you deploy your Habit Tracker application on a VPS (Linux server).

## 📋 Prerequisites

- VPS with Ubuntu 20.04+ or similar Linux distribution
- Root or sudo access
- Domain name (optional but recommended) or VPS IP address
- SSH access to your VPS

---

## 🔧 Step 1: Prepare Your VPS

### 1.1 Connect to VPS
```bash
ssh root@your_vps_ip
# or
ssh username@your_vps_ip
```

### 1.2 Update System
```bash
sudo apt update && sudo apt upgrade -y
```

### 1.3 Install Java 17
```bash
# Install OpenJDK 17
sudo apt install openjdk-17-jdk -y

# Verify installation
java -version
# Should show: openjdk version "17.x.x"
```

### 1.4 Install Maven
```bash
sudo apt install maven -y

# Verify
mvn -version
```

### 1.5 Install MySQL
```bash
# Install MySQL Server
sudo apt install mysql-server -y

# Secure MySQL installation
sudo mysql_secure_installation

# Follow the prompts:
# - Set root password
# - Remove anonymous users: Yes
# - Disallow root login remotely: Yes
# - Remove test database: Yes
# - Reload privilege tables: Yes
```

### 1.6 Install Node.js and npm
```bash
# Install Node.js 18+
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install nodejs -y

# Verify
node -v
npm -v
```

### 1.7 Install Nginx (Web Server)
```bash
sudo apt install nginx -y

# Start and enable nginx
sudo systemctl start nginx
sudo systemctl enable nginx
```

---

## 🗄️ Step 2: Setup MySQL Database

### 2.1 Create Database and User
```bash
# Login to MySQL
sudo mysql -u root -p

# In MySQL prompt, run:
CREATE DATABASE habit_tracker;

# Create a new user (replace 'yourpassword' with a strong password)
CREATE USER 'habittracker_user'@'localhost' IDENTIFIED BY 'yourpassword';

# Grant privileges
GRANT ALL PRIVILEGES ON habit_tracker.* TO 'habittracker_user'@'localhost';

# Flush privileges and exit
FLUSH PRIVILEGES;
EXIT;
```

### 2.2 Note Down Database Credentials
```
Database Name: habit_tracker
Username: habittracker_user
Password: [your chosen password]
Host: localhost
Port: 3306
```

---

## 📦 Step 3: Deploy Backend (Spring Boot)

### 3.1 Upload Your Code to VPS

**Option A: Using Git (Recommended)**
```bash
# Install git if not already installed
sudo apt install git -y

# Navigate to your preferred directory
cd /opt

# Clone your repository
git clone https://github.com/yourusername/habittracker.git
cd habittracker
```

**Option B: Using SCP/SFTP**
```bash
# From your local machine, upload files:
scp -r /path/to/habittracker root@your_vps_ip:/opt/
```

### 3.2 Configure Production Settings

Edit the production configuration file:
```bash
cd /opt/habittracker/backend/src/main/resources
nano application-prod.properties
```

Update these values:
```properties
# Database credentials (use the ones from Step 2.2)
spring.datasource.url=jdbc:mysql://localhost:3306/habit_tracker?createDatabaseIfNotExist=true&useSSL=false&serverTimezone=UTC
spring.datasource.username=habittracker_user
spring.datasource.password=yourpassword

# JWT Secret (generate a long random string)
jwt.secret=put-a-long-random-string-here-at-least-64-characters-for-security

# CORS (add your domain or VPS IP)
cors.allowed-origins=https://yourdomain.com,http://your_vps_ip
```

**Generate a secure JWT secret:**
```bash
# Generate random string for JWT secret
openssl rand -base64 64
# Copy the output and paste in jwt.secret
```

### 3.3 Build and Deploy Backend

```bash
# Navigate to backend directory
cd /opt/habittracker/backend

# Build the application
mvn clean package -DskipTests

# Create logs directory
mkdir -p /opt/habittracker/logs

# Run the application
nohup java -jar target/habit-tracker-backend-1.0.0.jar \
    --spring.profiles.active=prod \
    > /opt/habittracker/logs/backend.log 2>&1 &

# Save the process ID
echo $! > /opt/habittracker/backend.pid
```

### 3.4 Verify Backend is Running

```bash
# Check if the process is running
ps aux | grep habit-tracker

# Check logs
tail -f /opt/habittracker/logs/backend.log

# Test the API
curl http://localhost:8080/api/auth/me
# Should return 401 Unauthorized (which is expected without authentication)
```

### 3.5 Create Systemd Service (Optional but Recommended)

This ensures your backend starts automatically on server reboot:

```bash
# Create service file
sudo nano /etc/systemd/system/habittracker.service
```

Add this content:
```ini
[Unit]
Description=Habit Tracker Backend
After=mysql.service

[Service]
Type=simple
User=root
WorkingDirectory=/opt/habittracker/backend
ExecStart=/usr/bin/java -jar /opt/habittracker/backend/target/habit-tracker-backend-1.0.0.jar --spring.profiles.active=prod
Restart=on-failure
RestartSec=10
StandardOutput=append:/opt/habittracker/logs/backend.log
StandardError=append:/opt/habittracker/logs/backend.log

[Install]
WantedBy=multi-user.target
```

Enable and start the service:
```bash
# Reload systemd
sudo systemctl daemon-reload

# Enable service (start on boot)
sudo systemctl enable habittracker

# Start the service
sudo systemctl start habittracker

# Check status
sudo systemctl status habittracker

# View logs
sudo journalctl -u habittracker -f
```

---

## 🎨 Step 4: Deploy Frontend (React)

### 4.1 Configure Frontend for Production

```bash
cd /opt/habittracker/frontend

# Edit production environment file
nano .env.production
```

Update the API URL:
```env
# If you have a domain:
VITE_API_URL=https://yourdomain.com/api

# If using only IP (not recommended for production but works):
VITE_API_URL=http://your_vps_ip:8080/api
```

### 4.2 Build Frontend

```bash
cd /opt/habittracker/frontend

# Install dependencies
npm install

# Build for production
npm run build
```

### 4.3 Deploy to Web Server

```bash
# Create web directory if it doesn't exist
sudo mkdir -p /var/www/habittracker

# Copy built files to web directory
sudo cp -r dist/* /var/www/habittracker/

# Set proper permissions
sudo chown -R www-data:www-data /var/www/habittracker
sudo chmod -R 755 /var/www/habittracker
```

---

## 🌐 Step 5: Configure Nginx

### 5.1 Create Nginx Configuration

```bash
sudo nano /etc/nginx/sites-available/habittracker
```

Add this configuration:

```nginx
# Backend API proxy
upstream backend {
    server 127.0.0.1:8080;
}

server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;  # Change to your domain or VPS IP
    
    # Frontend
    location / {
        root /var/www/habittracker;
        try_files $uri $uri/ /index.html;
        
        # Enable gzip compression
        gzip on;
        gzip_types text/css application/javascript application/json;
    }
    
    # Backend API
    location /api/ {
        proxy_pass http://backend/api/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        # CORS headers (if needed)
        add_header 'Access-Control-Allow-Origin' '*' always;
        add_header 'Access-Control-Allow-Methods' 'GET, POST, PUT, DELETE, OPTIONS' always;
        add_header 'Access-Control-Allow-Headers' 'Authorization, Content-Type' always;
    }
    
    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
}
```

### 5.2 Enable the Site

```bash
# Create symbolic link to enable site
sudo ln -s /etc/nginx/sites-available/habittracker /etc/nginx/sites-enabled/

# Remove default site (optional)
sudo rm /etc/nginx/sites-enabled/default

# Test nginx configuration
sudo nginx -t

# Restart nginx
sudo systemctl restart nginx
```

---

## 🔒 Step 6: Setup SSL/HTTPS (Recommended)

### 6.1 Install Certbot

```bash
sudo apt install certbot python3-certbot-nginx -y
```

### 6.2 Obtain SSL Certificate

```bash
# Make sure your domain points to your VPS IP
# Then run:
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com

# Follow the prompts:
# - Enter your email
# - Agree to terms
# - Choose redirect HTTP to HTTPS: Yes
```

### 6.3 Auto-Renewal

```bash
# Test auto-renewal
sudo certbot renew --dry-run

# Certbot automatically sets up auto-renewal
```

---

## 🔥 Step 7: Configure Firewall

```bash
# Allow SSH (important!)
sudo ufw allow OpenSSH

# Allow HTTP and HTTPS
sudo ufw allow 'Nginx Full'

# Allow backend port (if you want direct access)
sudo ufw allow 8080

# Enable firewall
sudo ufw enable

# Check status
sudo ufw status
```

---

## ✅ Step 8: Verify Deployment

### 8.1 Check Backend
```bash
# Check if backend is running
sudo systemctl status habittracker

# Check backend logs
tail -f /opt/habittracker/logs/backend.log

# Test API directly
curl http://localhost:8080/api/auth/me
```

### 8.2 Check Frontend
```bash
# Check nginx status
sudo systemctl status nginx

# View nginx logs
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log
```

### 8.3 Access Your Application

Open your browser and go to:
- `http://yourdomain.com` (or `http://your_vps_ip`)
- You should see the Habit Tracker application
- Try registering and logging in

---

## 🔄 Updating Your Application

### Update Backend
```bash
cd /opt/habittracker

# Pull latest changes (if using git)
git pull

# Rebuild
cd backend
mvn clean package -DskipTests

# Restart service
sudo systemctl restart habittracker
```

### Update Frontend
```bash
cd /opt/habittracker

# Pull latest changes
git pull

# Rebuild frontend
cd frontend
npm install
npm run build

# Copy to web directory
sudo cp -r dist/* /var/www/habittracker/
```

---

## 🛠️ Useful Commands

### Backend Management
```bash
# Start backend
sudo systemctl start habittracker

# Stop backend
sudo systemctl stop habittracker

# Restart backend
sudo systemctl restart habittracker

# View backend logs
sudo journalctl -u habittracker -f
tail -f /opt/habittracker/logs/backend.log
```

### Nginx Management
```bash
# Start nginx
sudo systemctl start nginx

# Stop nginx
sudo systemctl stop nginx

# Restart nginx
sudo systemctl restart nginx

# Test configuration
sudo nginx -t

# View logs
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log
```

### MySQL Management
```bash
# Access MySQL
sudo mysql -u root -p

# Backup database
mysqldump -u habittracker_user -p habit_tracker > backup.sql

# Restore database
mysql -u habittracker_user -p habit_tracker < backup.sql
```

---

## 🐛 Troubleshooting

### Backend not starting
```bash
# Check logs
sudo journalctl -u habittracker -n 100 --no-pager

# Check if port 8080 is in use
sudo netstat -tulpn | grep 8080

# Check database connection
mysql -u habittracker_user -p habit_tracker
```

### Frontend not loading
```bash
# Check nginx logs
sudo tail -f /var/log/nginx/error.log

# Verify files exist
ls -la /var/www/habittracker/

# Check nginx configuration
sudo nginx -t
```

### Database connection errors
```bash
# Check MySQL is running
sudo systemctl status mysql

# Verify database exists
sudo mysql -u root -p -e "SHOW DATABASES;"

# Check user permissions
sudo mysql -u root -p -e "SHOW GRANTS FOR 'habittracker_user'@'localhost';"
```

### CORS errors
- Update `application-prod.properties` with correct domain
- Restart backend: `sudo systemctl restart habittracker`
- Update nginx CORS headers if needed

---

## 📊 Monitoring

### Check System Resources
```bash
# CPU and memory usage
htop

# Disk usage
df -h

# Check application memory
ps aux | grep java
```

### Setup Log Rotation (Optional)
```bash
sudo nano /etc/logrotate.d/habittracker
```

Add:
```
/opt/habittracker/logs/*.log {
    daily
    missingok
    rotate 14
    compress
    notifempty
    create 0644 root root
}
```

---

## 🎉 You're Done!

Your Habit Tracker application is now running on your VPS!

**Access it at:** `https://yourdomain.com` or `http://your_vps_ip`

### Next Steps:
1. ✅ Test all features (register, login, create habits)
2. ✅ Set up regular database backups
3. ✅ Monitor logs for errors
4. ✅ Set up monitoring (optional: Prometheus, Grafana)
5. ✅ Configure automatic updates (optional)

---

## 📞 Quick Reference

| Component | Location | Command |
|-----------|----------|---------|
| Backend JAR | `/opt/habittracker/backend/target/` | `sudo systemctl restart habittracker` |
| Frontend Files | `/var/www/habittracker/` | `sudo cp -r dist/* /var/www/habittracker/` |
| Backend Logs | `/opt/habittracker/logs/backend.log` | `tail -f /opt/habittracker/logs/backend.log` |
| Nginx Logs | `/var/log/nginx/` | `sudo tail -f /var/log/nginx/error.log` |
| Config | `/opt/habittracker/backend/src/main/resources/application-prod.properties` | `nano application-prod.properties` |

---

**Need help?** Check the troubleshooting section or review the logs for error messages.

