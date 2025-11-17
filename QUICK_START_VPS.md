# ⚡ Quick Start - VPS Deployment (30 Minutes)

This is a simplified guide to get your app running quickly on VPS.

## 🎯 Before You Start

You need:
- ✅ VPS with Ubuntu (any provider: Hostinger, DigitalOcean, etc.)
- ✅ SSH access to VPS
- ✅ Your VPS IP address

---

## 📝 Step-by-Step Commands

### 1️⃣ Connect to VPS
```bash
ssh root@YOUR_VPS_IP
```

### 2️⃣ Install Everything (Copy-Paste This)
```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Java 17
sudo apt install openjdk-17-jdk -y

# Install Maven
sudo apt install maven -y

# Install MySQL
sudo apt install mysql-server -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install nodejs -y

# Install Nginx
sudo apt install nginx -y
sudo systemctl start nginx
sudo systemctl enable nginx

# Install Git
sudo apt install git -y
```

### 3️⃣ Setup MySQL Database
```bash
# Login to MySQL
sudo mysql

# Run these commands inside MySQL:
```
```sql
CREATE DATABASE habit_tracker;
CREATE USER 'habituser'@'localhost' IDENTIFIED BY 'HabitPass2024!';
GRANT ALL PRIVILEGES ON habit_tracker.* TO 'habituser'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

### 4️⃣ Upload Your Code

**Option A: Using Git**
```bash
cd /opt
git clone YOUR_GITHUB_REPO_URL habittracker
cd habittracker
```

**Option B: Upload from Your Computer**
```bash
# Run this from YOUR LOCAL COMPUTER (not VPS):
scp -r /path/to/habittracker-master root@YOUR_VPS_IP:/opt/habittracker
```

### 5️⃣ Configure Backend

```bash
cd /opt/habittracker/backend/src/main/resources

# Edit production config
nano application-prod.properties
```

**Change these 3 things:**
1. Database password: `spring.datasource.password=HabitPass2024!`
2. JWT secret: `jwt.secret=` (paste a long random string)
3. CORS: `cors.allowed-origins=http://YOUR_VPS_IP`

**Generate JWT Secret:**
```bash
# Run this and copy the output:
openssl rand -base64 64
# Paste it in jwt.secret=
```

Save file: `Ctrl + X`, then `Y`, then `Enter`

### 6️⃣ Build & Start Backend

```bash
cd /opt/habittracker/backend

# Build
mvn clean package -DskipTests

# Create logs folder
mkdir -p /opt/habittracker/logs

# Start backend
nohup java -jar target/habit-tracker-backend-1.0.0.jar \
    --spring.profiles.active=prod \
    > /opt/habittracker/logs/backend.log 2>&1 &

# Check if it's running
tail -f /opt/habittracker/logs/backend.log
# Press Ctrl+C to stop viewing logs
```

### 7️⃣ Configure Frontend

```bash
cd /opt/habittracker/frontend

# Create production config
nano .env.production
```

Add this line (replace YOUR_VPS_IP):
```
VITE_API_URL=http://YOUR_VPS_IP:8080/api
```

Save: `Ctrl + X`, `Y`, `Enter`

### 8️⃣ Build Frontend

```bash
# Still in frontend folder
npm install
npm run build

# Copy to web folder
sudo mkdir -p /var/www/habittracker
sudo cp -r dist/* /var/www/habittracker/
```

### 9️⃣ Configure Nginx

```bash
sudo nano /etc/nginx/sites-available/habittracker
```

**Paste this (replace YOUR_VPS_IP):**
```nginx
upstream backend {
    server 127.0.0.1:8080;
}

server {
    listen 80;
    server_name YOUR_VPS_IP;
    
    location / {
        root /var/www/habittracker;
        try_files $uri $uri/ /index.html;
    }
    
    location /api/ {
        proxy_pass http://backend/api/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

Save and enable:
```bash
# Enable site
sudo ln -s /etc/nginx/sites-available/habittracker /etc/nginx/sites-enabled/

# Remove default
sudo rm /etc/nginx/sites-enabled/default

# Test config
sudo nginx -t

# Restart nginx
sudo systemctl restart nginx
```

### 🔟 Configure Firewall

```bash
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw allow 8080
sudo ufw enable
# Type 'y' when asked
```

---

## ✅ Test Your App

Open your browser and go to:
```
http://YOUR_VPS_IP
```

You should see the Habit Tracker app! 🎉

Try:
1. Register a new account
2. Login
3. Create a habit

---

## 🔧 Useful Commands

**View Backend Logs:**
```bash
tail -f /opt/habittracker/logs/backend.log
```

**Restart Backend:**
```bash
pkill -f habit-tracker
cd /opt/habittracker/backend
nohup java -jar target/habit-tracker-backend-1.0.0.jar \
    --spring.profiles.active=prod \
    > /opt/habittracker/logs/backend.log 2>&1 &
```

**Restart Nginx:**
```bash
sudo systemctl restart nginx
```

**Check What's Running:**
```bash
ps aux | grep habit-tracker  # Backend
sudo systemctl status nginx  # Nginx
```

---

## 🐛 Problems?

### Backend won't start?
```bash
# Check logs:
tail -100 /opt/habittracker/logs/backend.log

# Check if MySQL is running:
sudo systemctl status mysql

# Test database connection:
mysql -u habituser -p habit_tracker
# Enter password: HabitPass2024!
```

### Frontend shows blank page?
```bash
# Check nginx logs:
sudo tail -f /var/log/nginx/error.log

# Make sure files exist:
ls -la /var/www/habittracker/
```

### Can't connect to API?
```bash
# Make sure backend is running:
ps aux | grep habit-tracker

# Test API directly:
curl http://localhost:8080/api/auth/me
# Should return: {"error":"No token found"}

# Check firewall:
sudo ufw status
```

---

## 📌 What You Just Did

1. ✅ Installed Java, Maven, MySQL, Node.js, Nginx
2. ✅ Created MySQL database
3. ✅ Configured backend for production
4. ✅ Built and started Spring Boot backend
5. ✅ Built React frontend
6. ✅ Configured Nginx as web server
7. ✅ Set up firewall

---

## 🚀 Next Steps

- [ ] Get a domain name and point it to your VPS IP
- [ ] Set up SSL/HTTPS (see full guide: VPS_DEPLOYMENT_GUIDE.md)
- [ ] Set up auto-start for backend (systemd service)
- [ ] Set up database backups

---

**Your app is live at:** `http://YOUR_VPS_IP` 🎉

For detailed instructions, see: `VPS_DEPLOYMENT_GUIDE.md`

