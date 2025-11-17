# Habit Tracker - Complete Setup Guide

This guide will help you set up and run both the frontend and backend of the Habit Tracker application.

## Prerequisites

- **Java 17+** - Download from [Oracle](https://www.oracle.com/java/technologies/downloads/) or use [OpenJDK](https://openjdk.org/)
- **Maven 3.6+** - Usually comes with Java or download from [Maven](https://maven.apache.org/download.cgi)
- **MySQL 8.0+** - Download from [MySQL](https://dev.mysql.com/downloads/mysql/)
- **Node.js 18+** - Download from [Node.js](https://nodejs.org/)
- **npm** - Comes with Node.js

## Backend Setup (Spring Boot + MySQL)

### 1. Database Setup

1. Install MySQL if not already installed
2. Start MySQL service
3. Create a database (or it will be created automatically):
   ```sql
   CREATE DATABASE IF NOT EXISTS habit_tracker;
   ```

### 2. Configure Database Connection

Edit `backend/src/main/resources/application.properties`:

```properties
spring.datasource.username=root
spring.datasource.password=your_mysql_password
```

Replace `your_mysql_password` with your actual MySQL root password.

### 3. Configure JWT Secret

Edit `backend/src/main/resources/application.properties`:

```properties
jwt.secret=your-secret-key-change-this-in-production-use-a-long-random-string
```

**Important:** Change this to a long, random string in production!

### 4. Build and Run Backend

```bash
cd backend
mvn clean install
mvn spring-boot:run
```

The backend will start on `http://localhost:8080`

### 5. Verify Backend is Running

Open your browser and go to:
- `http://localhost:8080/api/auth/me` (should return 401 Unauthorized, which is expected)

## Frontend Setup (React + Vite)

### 1. Install Dependencies

```bash
cd frontend
npm install
```

### 2. Configure API URL (if needed)

The frontend is already configured to use `http://localhost:8080/api` by default.

If your backend runs on a different port, edit `frontend/src/services/api.js`:

```javascript
const API_BASE_URL = 'http://localhost:8080/api';
```

### 3. Run Frontend

```bash
cd frontend
npm run dev
```

The frontend will start on `http://localhost:5173` (or another port if 5173 is busy)

## Running the Application

1. **Start MySQL** (if not running as a service)
2. **Start Backend:**
   ```bash
   cd backend
   mvn spring-boot:run
   ```
3. **Start Frontend** (in a new terminal):
   ```bash
   cd frontend
   npm run dev
   ```
4. **Open Browser:**
   - Navigate to `http://localhost:5173` (or the port shown in terminal)
   - Register a new account or login

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (requires JWT)

### Habits
- `GET /api/habits` - Get all habits
- `GET /api/habits/{id}` - Get habit by ID
- `POST /api/habits` - Create habit
- `PUT /api/habits/{id}` - Update habit
- `DELETE /api/habits/{id}` - Delete habit

### Habit Logs
- `GET /api/habit-logs` - Get all logs
- `GET /api/habit-logs/range?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD` - Get logs by date range
- `POST /api/habit-logs/{habitId}` - Log habit completion

### Analytics
- `GET /api/analytics` - Get analytics
- `POST /api/analytics/generate` - Generate/refresh analytics

### Insights
- `GET /api/insights` - Get AI insights
- `GET /api/insights/recommendations` - Get recommendations

## Troubleshooting

### Backend Issues

1. **Port 8080 already in use:**
   - Change port in `application.properties`: `server.port=8081`
   - Update frontend API URL accordingly

2. **Database connection error:**
   - Verify MySQL is running
   - Check username/password in `application.properties`
   - Ensure database exists or can be created

3. **JWT errors:**
   - Make sure JWT secret is set in `application.properties`
   - Clear browser localStorage and login again

### Frontend Issues

1. **CORS errors:**
   - Backend CORS is configured for `http://localhost:5173` and `http://localhost:3000`
   - If using a different port, update `SecurityConfig.java` in backend

2. **API connection errors:**
   - Verify backend is running on `http://localhost:8080`
   - Check browser console for errors
   - Verify API URL in `frontend/src/services/api.js`

3. **Authentication issues:**
   - Clear browser localStorage
   - Register a new account
   - Check backend logs for errors

## Development Notes

- Backend uses Hibernate auto-update: database schema is created/updated automatically
- JWT tokens expire after 24 hours (configurable in `application.properties`)
- All API endpoints except `/api/auth/**` require JWT authentication
- Frontend stores JWT token in localStorage

## Production Considerations

1. **Change JWT secret** to a strong, random string
2. **Use environment variables** for database credentials
3. **Enable HTTPS** for production
4. **Configure proper CORS** origins
5. **Set up database backups**
6. **Use a production-grade MySQL** configuration
7. **Enable Spring Security** production settings
8. **Set up logging** and monitoring

## Project Structure

```
habit-tracker/
├── backend/                 # Spring Boot backend
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/
│   │   │   │   └── com/habittracker/
│   │   │   │       ├── controller/    # REST controllers
│   │   │   │       ├── service/      # Business logic
│   │   │   │       ├── repository/   # Data access
│   │   │   │       ├── model/        # Entities
│   │   │   │       ├── security/     # Security config
│   │   │   │       └── util/         # Utilities
│   │   │   └── resources/
│   │   │       └── application.properties
│   │   └── test/
│   └── pom.xml
└── frontend/                # React frontend
    ├── src/
    │   ├── components/     # React components
    │   ├── pages/          # Page components
    │   ├── services/       # API services
    │   └── contexts/       # React contexts
    └── package.json
```

## Support

If you encounter any issues:
1. Check the logs (backend console and browser console)
2. Verify all prerequisites are installed
3. Ensure MySQL is running
4. Check that ports 8080 and 5173 are available

