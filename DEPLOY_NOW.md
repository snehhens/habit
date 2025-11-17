# 🚀 DEPLOY NOW - Complete Step-by-Step Guide
## For Debian VPS: 72.61.117.42

**Copy and paste each command exactly as shown. Wait for each to complete before moving to the next.**

---

## ✅ PHASE 1: SYSTEM SETUP (10 minutes)

### Step 1: Update System
```bash
apt update && apt upgrade -y
```
⏱️ *Wait for this to complete (may take 2-5 minutes)*

### Step 2: Install UFW Firewall
```bash
apt install ufw -y
```

### Step 3: Configure Firewall (IMPORTANT - Don't lock yourself out!)
```bash
# Allow SSH first (so you don't get locked out!)
ufw allow OpenSSH

# Check your current SSH port (usually 22)
netstat -tulpn | grep ssh

# If SSH is on a different port, allow it:
# ufw allow YOUR_SSH_PORT/tcp

# Now enable firewall
ufw --force enable

# Verify
ufw status verbose
```

### Step 4: Allow Web Traffic
```bash
ufw allow 80/tcp
ufw allow 443/tcp
ufw allow 8080/tcp
ufw reload
ufw status
```

---

## ✅ PHASE 2: INSTALL SOFTWARE (15 minutes)

### Step 5: Install Java 17
```bash
# Try Java 17 first
apt install openjdk-17-jdk -y
```

**If that fails (package not found), use Java 11:**
```bash
apt install openjdk-11-jdk -y
```

**Verify:**
```bash
java -version
```
✅ *You should see version 11 or 17*

### Step 6: Install Maven
```bash
apt install maven -y
mvn -version
```

### Step 7: Install MySQL
```bash
apt install mysql-server -y

# Start MySQL
systemctl start mysql
systemctl enable mysql
systemctl status mysql
```
Press `q` to exit status view

### Step 8: Install Node.js 18
```bash
# Install curl if not present
apt install curl -y

# Add Node.js repository
curl -fsSL https://deb.nodesource.com/setup_18.x | bash -

# Install Node.js
apt install nodejs -y

# Verify
node -v
npm -v
```
✅ *Should show v18.x.x*

### Step 9: Install Nginx
```bash
apt install nginx -y
systemctl start nginx
systemctl enable nginx
systemctl status nginx
```
Press `q` to exit

### Step 10: Install Git
```bash
apt install git -y
git --version
```

---

## ✅ PHASE 3: SETUP MYSQL DATABASE (5 minutes)

### Step 11: Secure MySQL
```bash
mysql_secure_installation
```

**Answer the prompts:**
- Switch to unix_socket authentication? **N** (No)
- Change root password? **Y** (Yes) - Enter a strong password and remember it!
- Remove anonymous users? **Y** (Yes)
- Disallow root login remotely? **Y** (Yes)
- Remove test database? **Y** (Yes)
- Reload privilege tables? **Y** (Yes)

### Step 12: Create Database and User
```bash
mysql -u root -p
```
*Enter the MySQL root password you just created*

**Inside MySQL, run these commands one by one:**
```sql
CREATE DATABASE habit_tracker;

CREATE USER 'habituser'@'localhost' IDENTIFIED BY 'HabitSecure2024!';

GRANT ALL PRIVILEGES ON habit_tracker.* TO 'habituser'@'localhost';

FLUSH PRIVILEGES;

EXIT;
```

**Test the connection:**
```bash
mysql -u habituser -p habit_tracker
```
*Enter password: HabitSecure2024!*

Type `EXIT;` to leave MySQL

---

## ✅ PHASE 4: UPLOAD YOUR CODE (5 minutes)

### Step 13: Create Directory
```bash
mkdir -p /opt/habittracker
cd /opt/habittracker
```

### Step 14: Upload Code

**Option A - If you have Git repository:**
```bash
git clone YOUR_GITHUB_URL .
```

**Option B - Upload from your computer:**

**On YOUR LOCAL COMPUTER (new terminal), run:**
```bash
cd "C:\Users\snehp\Downloads\habittracker-master\habittracker-master"

scp -r backend frontend SETUP.md deploy-backend.sh deploy-frontend.sh root@72.61.117.42:/opt/habittracker/
```
*Enter your VPS password when prompted*

**Back on VPS, verify files:**
```bash
ls -la /opt/habittracker/
```
✅ *You should see: backend/ frontend/ and other files*

---

## ✅ PHASE 5: CONFIGURE BACKEND (5 minutes)

### Step 15: Edit Production Config
```bash
cd /opt/habittracker
nano backend/src/main/resources/application-prod.properties
```

**Edit these lines (use arrow keys to navigate):**

Find and change these values:
```properties
spring.datasource.username=habituser
spring.datasource.password=HabitSecure2024!
jwt.secret=YOUR_LONG_RANDOM_STRING_HERE
cors.allowed-origins=http://72.61.117.42
```

**For JWT secret, generate one:**
Press `Ctrl+Z` to pause nano (or open new SSH session), then run:
```bash
openssl rand -base64 64
```
Copy the output, then go back to nano:
```bash
fg
```
Paste the random string as jwt.secret value

**Save and exit:**
- Press `Ctrl + X`
- Press `Y`
- Press `Enter`

---

## ✅ PHASE 6: BUILD & DEPLOY BACKEND (10 minutes)

### Step 16: Build Backend
```bash
cd /opt/habittracker/backend

# Build (this will take 3-5 minutes)
mvn clean package -DskipTests
```
⏱️ *Wait for "BUILD SUCCESS"*

### Step 17: Create Logs Directory
```bash
mkdir -p /opt/habittracker/logs
```

### Step 18: Create Systemd Service
```bash
nano /etc/systemd/system/habittracker.service
```

**Paste this content:**
```ini
[Unit]
Description=Habit Tracker Spring Boot Backend
After=mysql.service network.target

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

**Save and exit:**
- `Ctrl + X`, `Y`, `Enter`

### Step 19: Start Backend Service
```bash
# Reload systemd
systemctl daemon-reload

# Enable service (start on boot)
systemctl enable habittracker

# Start service
systemctl start habittracker

# Check status
systemctl status habittracker
```
✅ *Should show "active (running)" in green*

Press `q` to exit

### Step 20: Verify Backend is Running
```bash
# Wait 10 seconds for backend to start
sleep 10

# Test API
curl http://localhost:8080/api/auth/me
```
✅ *Should return: {"error":"No token found"}* (This is GOOD!)

**View logs:**
```bash
tail -50 /opt/habittracker/logs/backend.log
```

---

## ✅ PHASE 7: CONFIGURE FRONTEND (5 minutes)

### Step 21: Create Frontend Production Config
```bash
cd /opt/habittracker/frontend

# Create .env.production file
cat > .env.production << 'EOF'
VITE_API_URL=http://72.61.117.42:8080/api
EOF

# Verify it was created
cat .env.production
```

### Step 22: Build Frontend
```bash
# Still in /opt/habittracker/frontend

# Install dependencies (takes 2-3 minutes)
npm install

# Build for production (takes 1-2 minutes)
npm run build
```
⏱️ *Wait for build to complete*

✅ *Should see "build complete" message*

### Step 23: Deploy Frontend to Web Directory
```bash
# Create web directory
mkdir -p /var/www/habittracker

# Copy built files
cp -r dist/* /var/www/habittracker/

# Set permissions
chown -R www-data:www-data /var/www/habittracker
chmod -R 755 /var/www/habittracker

# Verify files
ls -la /var/www/habittracker/
```
✅ *Should see index.html and assets folder*

---

## ✅ PHASE 8: CONFIGURE NGINX (5 minutes)

### Step 24: Create Nginx Configuration
```bash
nano /etc/nginx/sites-available/habittracker
```

**Paste this entire configuration:**
```nginx
upstream backend {
    server 127.0.0.1:8080;
}

server {
    listen 80;
    server_name 72.61.117.42;
    
    # Frontend
    location / {
        root /var/www/habittracker;
        try_files $uri $uri/ /index.html;
        
        # Caching for static assets
        location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
            expires 1y;
            add_header Cache-Control "public, immutable";
        }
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
        
        # Timeouts
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }
    
    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
}
```

**Save and exit:**
- `Ctrl + X`, `Y`, `Enter`

### Step 25: Enable Site
```bash
# Create symbolic link
ln -s /etc/nginx/sites-available/habittracker /etc/nginx/sites-enabled/

# Remove default site (optional)
rm -f /etc/nginx/sites-enabled/default

# Test configuration
nginx -t
```
✅ *Should say "test is successful"*

### Step 26: Restart Nginx
```bash
systemctl restart nginx
systemctl status nginx
```
✅ *Should show "active (running)"*

Press `q` to exit

---

## ✅ PHASE 9: FINAL TESTING (5 minutes)

### Step 27: Check All Services
```bash
# Check backend
systemctl status habittracker

# Check nginx
systemctl status nginx

# Check MySQL
systemctl status mysql

# Check logs
tail -30 /opt/habittracker/logs/backend.log
```

### Step 28: Test API Endpoints
```bash
# Test backend health
curl http://localhost:8080/api/auth/me

# Test through nginx
curl http://localhost/api/auth/me
```

### Step 29: Check Firewall
```bash
ufw status verbose
```

### Step 30: Test from Browser

**Open your browser and go to:**
```
http://72.61.117.42
```

✅ **You should see the Habit Tracker application!**

**Try these:**
1. Click "Register" and create an account
2. Login with your new account
3. Create a habit
4. Mark it complete

---

## ✅ PHASE 10: VERIFY OPENVPN STILL WORKS

### Step 31: Check OpenVPN
```bash
# Check if OpenVPN is still running
systemctl status openvpn
# or
ps aux | grep openvpn

# Check VPN connections
netstat -tulpn | grep 1194
```

✅ *Your VPN should still be working*

---

## 🎉 YOU'RE DONE!

### Access Your Application:
**URL:** http://72.61.117.42

### Important Credentials:
- **MySQL User:** habituser
- **MySQL Password:** HabitSecure2024!
- **Database:** habit_tracker

---

## 🛠️ USEFUL COMMANDS GOING FORWARD

### View Backend Logs:
```bash
tail -f /opt/habittracker/logs/backend.log
```
Press `Ctrl+C` to stop

### Restart Backend:
```bash
systemctl restart habittracker
systemctl status habittracker
```

### Restart Nginx:
```bash
systemctl restart nginx
systemctl status nginx
```

### Check All Services:
```bash
systemctl status habittracker nginx mysql
```

### View Nginx Logs:
```bash
tail -f /var/log/nginx/error.log
tail -f /var/log/nginx/access.log
```

---

## 🐛 TROUBLESHOOTING

### Backend Won't Start:
```bash
# Check logs
journalctl -u habittracker -n 100 --no-pager

# Check if port 8080 is in use
netstat -tulpn | grep 8080

# Try starting manually to see errors
cd /opt/habittracker/backend
java -jar target/habit-tracker-backend-1.0.0.jar --spring.profiles.active=prod
```
Press `Ctrl+C` to stop

### Frontend Shows Blank Page:
```bash
# Check nginx logs
tail -50 /var/log/nginx/error.log

# Verify files exist
ls -la /var/www/habittracker/

# Check nginx config
nginx -t
```

### Can't Connect to Backend:
```bash
# Check backend is running
curl http://localhost:8080/api/auth/me

# Check firewall
ufw status

# Check backend logs
tail -100 /opt/habittracker/logs/backend.log
```

### Database Connection Error:
```bash
# Test database connection
mysql -u habituser -p habit_tracker

# Check MySQL is running
systemctl status mysql

# Check backend config
cat /opt/habittracker/backend/src/main/resources/application-prod.properties
```

---

## 📊 SYSTEM MONITORING

### Check Resource Usage:
```bash
# Memory
free -h

# Disk space
df -h

# Running processes
htop
```
Press `q` to exit htop

### Check Application Health:
```bash
# All services
systemctl status habittracker nginx mysql

# Ports in use
netstat -tulpn
```

---

## 🔄 UPDATE YOUR APPLICATION

### Update Backend:
```bash
# Stop service
systemctl stop habittracker

# Rebuild
cd /opt/habittracker/backend
mvn clean package -DskipTests

# Start service
systemctl start habittracker
systemctl status habittracker
```

### Update Frontend:
```bash
cd /opt/habittracker/frontend

# Rebuild
npm run build

# Deploy
cp -r dist/* /var/www/habittracker/

# Restart nginx
systemctl restart nginx
```

---

## 💾 BACKUP YOUR DATA

### Backup Database:
```bash
mysqldump -u habituser -p habit_tracker > /root/backup_$(date +%Y%m%d_%H%M%S).sql
```

### Restore Database:
```bash
mysql -u habituser -p habit_tracker < /root/backup_YYYYMMDD_HHMMSS.sql
```

---

## 🎯 SUMMARY

✅ **Installed:** Java, Maven, MySQL, Node.js, Nginx  
✅ **Configured:** Database, Backend, Frontend  
✅ **Deployed:** Application running on port 80  
✅ **Secured:** Firewall configured  
✅ **Verified:** OpenVPN still working  

**Your app:** http://72.61.117.42  
**Backend API:** http://72.61.117.42:8080/api  
**VPN:** Still running on port 1194  

---

**🎉 Congratulations! Your Habit Tracker is LIVE!**

