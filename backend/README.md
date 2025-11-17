# Habit Tracker Backend

Spring Boot backend application for the Habit Tracker frontend.

## Prerequisites

- Java 17 or higher
- Maven 3.6+
- MySQL 8.0+

## Setup Instructions

### 1. Database Setup

1. Install MySQL if not already installed
2. Create a database (or it will be created automatically):
   ```sql
   CREATE DATABASE IF NOT EXISTS habit_tracker;
   ```
3. Update database credentials in `src/main/resources/application.properties`:
   ```properties
   spring.datasource.username=root
   spring.datasource.password=your_password
   ```

### 2. Configuration

Update the JWT secret in `src/main/resources/application.properties`:
```properties
jwt.secret=your-secret-key-change-this-in-production-use-a-long-random-string
```

### 3. Build and Run

#### Using Maven:
```bash
cd backend
mvn clean install
mvn spring-boot:run
```

#### Using IDE:
- Import the project as a Maven project
- Run `HabitTrackerApplication.java`

The server will start on `http://localhost:8080`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (requires authentication)

### Habits
- `GET /api/habits` - Get all habits for authenticated user
- `GET /api/habits/{id}` - Get habit by ID
- `POST /api/habits` - Create a new habit
- `PUT /api/habits/{id}` - Update a habit
- `DELETE /api/habits/{id}` - Delete a habit

### Habit Logs
- `GET /api/habit-logs` - Get all logs for authenticated user
- `GET /api/habit-logs/range?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD` - Get logs by date range
- `POST /api/habit-logs/{habitId}` - Log habit completion

### Analytics
- `GET /api/analytics` - Get analytics for authenticated user
- `POST /api/analytics/generate` - Generate/refresh analytics

### Insights
- `GET /api/insights` - Get AI insights
- `GET /api/insights/recommendations` - Get recommendations

## Authentication

All endpoints except `/api/auth/**` require JWT authentication.

Include the JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

## Frontend Integration

The backend is configured to accept requests from:
- `http://localhost:5173` (Vite default)
- `http://localhost:3000` (React default)

Update CORS configuration in `SecurityConfig.java` if using different ports.

## Database Schema

The database schema is automatically created by Hibernate on first run. Tables:
- `users` - User accounts
- `habits` - User habits
- `habit_logs` - Daily habit completion logs
- `analytics` - User analytics data
- `user_roles` - User roles mapping
- `habit_scheduled_days` - Habit scheduled days mapping

## Development

- The application uses Spring Boot DevTools for hot reloading
- Hibernate will auto-update the database schema on startup
- Logs are configured to show SQL queries in development mode

