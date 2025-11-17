# 🚀 Habit Tracker - VPS Deployment Guide

**Your application is now READY for VPS deployment!** 

All necessary configuration files have been created. You just need to follow the steps below.

---

## 📁 What Was Changed

### ✅ Backend Changes:
1. **Created**: `backend/src/main/resources/application-prod.properties` - Production database config
2. **Updated**: Nothing in existing code (zero impact on development)

### ✅ Frontend Changes:
1. **Updated**: `frontend/src/services/api.js` - Now uses environment variables
2. **Created**: `frontend/.env.development` - For local development
3. **Created**: `frontend/.env.production` - For production (YOU NEED TO EDIT THIS)
4. **Created**: `frontend/.env.example` - Template with instructions

### ✅ New Deployment Files:
1. `VPS_DEPLOYMENT_GUIDE.md` - Complete detailed guide (100+ steps)
2. `QUICK_START_VPS.md` - Fast deployment (30 minutes)
3. `DEPLOYMENT_CHECKLIST.md` - Checklist to track progress
4. `deploy-backend.sh` - Script to deploy backend
5. `deploy-frontend.sh` - Script to deploy frontend
6. `nginx-config-example.conf` - Nginx web server config
7. `habittracker.service` - Auto-start service for backend

---

## 🎯 Choose Your Path

### 🏃 Fast Track (30 minutes)
**Follow this:** `QUICK_START_VPS.md`
- Copy-paste commands
- Get running quickly
- Perfect for testing

### 📚 Complete Guide (1-2 hours)
**Follow this:** `VPS_DEPLOYMENT_GUIDE.md`
- Detailed explanations
- Production-ready setup
- SSL/HTTPS configuration
- Monitoring and maintenance

---

## ⚡ Before You Deploy

### 1. Edit Production Config Files

#### Backend: `backend/src/main/resources/application-prod.properties`
```properties
# CHANGE THESE 3 THINGS:
spring.datasource.username=YOUR_DB_USERNAME
spring.datasource.password=YOUR_DB_PASSWORD
jwt.secret=GENERATE_LONG_RANDOM_STRING_HERE
cors.allowed-origins=http://YOUR_VPS_IP
```

#### Frontend: `frontend/.env.production`
```env
# CHANGE THIS:
VITE_API_URL=http://YOUR_VPS_IP:8080/api
# Or if you have domain:
# VITE_API_URL=https://yourdomain.com/api
```

### 2. Have Ready:
- ✅ VPS IP address
- ✅ SSH access to VPS
- ✅ Domain name (optional)

---

## 🚀 Quick Deployment Steps

### On Your VPS:

1. **Install Requirements** (5 min)
```bash
# Java, MySQL, Node.js, Nginx
# See QUICK_START_VPS.md for exact commands
```

2. **Setup MySQL** (2 min)
```bash
# Create database and user
# See QUICK_START_VPS.md
```

3. **Upload Your Code** (2 min)
```bash
# Via git or scp
cd /opt
git clone YOUR_REPO habittracker
```

4. **Deploy Backend** (5 min)
```bash
cd /opt/habittracker/backend
mvn clean package
java -jar target/habit-tracker-backend-1.0.0.jar --spring.profiles.active=prod &
```

5. **Deploy Frontend** (5 min)
```bash
cd /opt/habittracker/frontend
npm install && npm run build
sudo cp -r dist/* /var/www/habittracker/
```

6. **Configure Nginx** (5 min)
```bash
# Copy nginx-config-example.conf to /etc/nginx/sites-available/
# See QUICK_START_VPS.md for details
```

7. **Done!** 🎉
```
Visit: http://YOUR_VPS_IP
```

---

## 📋 Deployment Checklist

Track your progress: `DEPLOYMENT_CHECKLIST.md`

---

## 🛠️ How This Works

### Architecture:
```
User Browser
    ↓
Nginx (Port 80/443)
    ↓
├─→ Frontend (Static Files) → /var/www/habittracker/
    ↓
└─→ Backend API (Port 8080) → Spring Boot
        ↓
    MySQL Database
```

### Request Flow:
1. User visits `http://yourvpsip`
2. Nginx serves React frontend
3. Frontend makes API calls to `/api/*`
4. Nginx proxies to Spring Boot backend
5. Backend queries MySQL database
6. Response flows back to user

---

## 💡 Key Points

### ✅ What WILL Work:
- ✅ Full-stack application (Frontend + Backend + Database)
- ✅ All features working (habits, analytics, insights)
- ✅ User authentication with JWT
- ✅ Persistent data storage
- ✅ Auto-restart on server reboot (with systemd service)

### ⚠️ Development Still Works:
- Your local development is **NOT affected**
- Continue using `npm run dev` locally
- Production config is separate
- Both can run simultaneously

### 🔒 Security Included:
- JWT authentication
- Password hashing
- CORS protection
- Security headers
- Firewall configuration
- SSL/HTTPS ready

---

## 📊 Comparison: Shared Hosting vs VPS

| Feature | Shared Hosting | VPS |
|---------|---------------|-----|
| Java/Spring Boot | ❌ Not supported | ✅ Fully supported |
| MySQL | ✅ Yes | ✅ Yes |
| Custom Ports | ❌ No | ✅ Yes |
| Root Access | ❌ No | ✅ Yes |
| Cost | $2-5/month | $4-10/month |
| **This App** | ❌ **Won't work** | ✅ **Will work** |

---

## 🆘 Need Help?

### Check These:
1. **Backend not starting?** → Check logs: `tail -f /opt/habittracker/logs/backend.log`
2. **Frontend blank?** → Check nginx logs: `sudo tail -f /var/log/nginx/error.log`
3. **API errors?** → Check CORS in `application-prod.properties`
4. **Database errors?** → Verify MySQL credentials

### Troubleshooting:
- See `VPS_DEPLOYMENT_GUIDE.md` → Troubleshooting section
- Check backend logs
- Check nginx logs
- Verify firewall settings
- Test database connection

---

## 🎓 What You'll Learn

By deploying this, you'll learn:
- ✅ Linux server administration
- ✅ Java application deployment
- ✅ MySQL database management
- ✅ Nginx web server configuration
- ✅ SSL/HTTPS setup
- ✅ Firewall configuration
- ✅ Production best practices

---

## 📞 Quick Reference

| Item | Location | Command |
|------|----------|---------|
| Backend Config | `backend/src/main/resources/application-prod.properties` | Edit before deploy |
| Frontend Config | `frontend/.env.production` | Edit before deploy |
| Deployment Guide | `QUICK_START_VPS.md` or `VPS_DEPLOYMENT_GUIDE.md` | Read first |
| Nginx Config | `nginx-config-example.conf` | Copy to VPS |
| Service File | `habittracker.service` | Copy to VPS |

---

## ⏱️ Time Estimates

- **First-time deployment**: 1-2 hours
- **Re-deployment**: 10-15 minutes
- **Updates**: 5 minutes

---

## 🎉 Ready to Deploy?

1. **Read**: `QUICK_START_VPS.md` (recommended) OR `VPS_DEPLOYMENT_GUIDE.md` (detailed)
2. **Edit**: Production config files (database, JWT secret, domain/IP)
3. **Deploy**: Follow the guide step-by-step
4. **Test**: Visit your VPS IP in browser
5. **Celebrate**: Your app is live! 🚀

---

## 📝 Summary

**What changed in your code:**
- ✅ Almost nothing! Just added production configs
- ✅ Your development workflow unchanged
- ✅ Added environment variable support to frontend API

**What you got:**
- ✅ Production-ready configuration files
- ✅ Deployment scripts
- ✅ Complete deployment guides
- ✅ Nginx configuration
- ✅ Systemd service file
- ✅ Troubleshooting guides

**What you need to do:**
1. Edit 2 config files (backend and frontend)
2. Follow QUICK_START_VPS.md
3. Deploy and enjoy!

---

**Your app will be live at:** `http://YOUR_VPS_IP` 🌐

Good luck! 🚀

