# ✅ Deployment Checklist

Use this checklist to ensure you've completed all necessary steps for VPS deployment.

## 📋 Pre-Deployment

- [ ] VPS access confirmed (SSH works)
- [ ] VPS has at least 2GB RAM (recommended)
- [ ] VPS has at least 20GB storage
- [ ] Domain name ready (optional but recommended)
- [ ] Have your VPS IP address

---

## 🔧 VPS Setup

- [ ] System updated (`apt update && apt upgrade`)
- [ ] Java 17 installed and verified (`java -version`)
- [ ] Maven installed (`mvn -version`)
- [ ] MySQL installed and running
- [ ] Node.js 18+ installed (`node -v`)
- [ ] npm installed (`npm -v`)
- [ ] Nginx installed and running
- [ ] Git installed

---

## 🗄️ Database Setup

- [ ] MySQL root password set
- [ ] Database `habit_tracker` created
- [ ] Database user created
- [ ] Privileges granted to user
- [ ] Database connection tested
- [ ] Database credentials noted down

---

## 📦 Backend Configuration

- [ ] Code uploaded to VPS (at `/opt/habittracker`)
- [ ] `application-prod.properties` created
- [ ] Database credentials updated in config
- [ ] JWT secret generated and added (64+ characters)
- [ ] CORS origins configured (with your domain/IP)
- [ ] Backend built successfully (`mvn clean package`)
- [ ] Backend JAR file exists in `target/` folder
- [ ] Logs directory created
- [ ] Backend started and running
- [ ] Backend API responds (curl test works)
- [ ] Systemd service created (optional but recommended)
- [ ] Backend service enabled to start on boot

---

## 🎨 Frontend Configuration

- [ ] `.env.production` created (or .env.example copied)
- [ ] API URL configured with VPS domain/IP
- [ ] Dependencies installed (`npm install`)
- [ ] Frontend built successfully (`npm run build`)
- [ ] `dist/` folder created
- [ ] Frontend files copied to `/var/www/habittracker/`
- [ ] Proper permissions set on web files

---

## 🌐 Web Server (Nginx)

- [ ] Nginx configuration file created
- [ ] Server name set (domain or IP)
- [ ] Frontend location configured
- [ ] Backend proxy configured
- [ ] Configuration file placed in `sites-available`
- [ ] Symbolic link created in `sites-enabled`
- [ ] Default site removed (optional)
- [ ] Nginx configuration tested (`nginx -t`)
- [ ] Nginx restarted

---

## 🔒 Security

- [ ] Firewall (UFW) configured
- [ ] SSH allowed in firewall
- [ ] HTTP/HTTPS allowed in firewall
- [ ] Backend port 8080 allowed (if needed)
- [ ] Firewall enabled
- [ ] JWT secret is strong and unique
- [ ] Database user has minimal required privileges
- [ ] MySQL root remote login disabled
- [ ] SSL certificate installed (if using domain)
- [ ] HTTPS redirect enabled (if using SSL)

---

## ✅ Testing

- [ ] Application loads in browser
- [ ] Registration works
- [ ] Login works
- [ ] Can create habits
- [ ] Can log habit completion
- [ ] Analytics page loads
- [ ] Insights page loads
- [ ] All API calls working
- [ ] No console errors in browser
- [ ] Backend logs show no errors

---

## 🚀 Post-Deployment

- [ ] Backend logs monitored for errors
- [ ] Nginx logs checked
- [ ] Database backup strategy planned
- [ ] Auto-start configured for backend
- [ ] Log rotation configured
- [ ] Documentation updated with deployment details
- [ ] Team/stakeholders notified

---

## 📝 Documentation

- [ ] VPS IP address documented: `_________________`
- [ ] Domain name documented: `_________________`
- [ ] Database credentials saved securely
- [ ] JWT secret saved securely
- [ ] SSH credentials saved securely
- [ ] Deployment date: `_________________`

---

## 🔄 Maintenance Tasks

Set up these for long-term maintenance:

- [ ] Database backup schedule (daily/weekly)
- [ ] Log monitoring/rotation
- [ ] Security updates schedule
- [ ] SSL certificate renewal (auto-renew test)
- [ ] Performance monitoring setup
- [ ] Error alerting setup

---

## 📞 Important Commands Reference

### Start/Stop Backend
```bash
sudo systemctl start habittracker
sudo systemctl stop habittracker
sudo systemctl restart habittracker
sudo systemctl status habittracker
```

### View Logs
```bash
tail -f /opt/habittracker/logs/backend.log
sudo tail -f /var/log/nginx/error.log
sudo journalctl -u habittracker -f
```

### Nginx
```bash
sudo systemctl restart nginx
sudo nginx -t
```

### Database Backup
```bash
mysqldump -u habittracker_user -p habit_tracker > backup_$(date +%Y%m%d).sql
```

---

**Deployment Complete!** 🎉

Access your app at: `http://your_vps_ip` or `https://yourdomain.com`

