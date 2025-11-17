// src/services/mockData.js
import { format, subDays, startOfWeek, eachDayOfInterval } from "date-fns";

// Mock Users
export const mockUsers = [
  {
    id: "1",
    username: "demo_user",
    email: "demo@example.com",
    firstName: "Demo",
    lastName: "User",
    createdAt: new Date("2023-01-01"),
  },
];

// Mock Habits
export const mockHabits = [
  {
    id: "1",
    userId: "1",
    name: "Morning Meditation",
    description: "10 minutes of mindfulness meditation",
    category: "Wellness",
    targetFrequency: 7,
    scheduledDays: [1, 2, 3, 4, 5, 6, 7],
    color: "#4CAF50",
    icon: "🧘",
    isActive: true,
    createdAt: new Date("2023-09-01"),
    logs: [],
  },
  {
    id: "2",
    userId: "1",
    name: "Exercise",
    description: "30 minutes of physical activity",
    category: "Fitness",
    targetFrequency: 5,
    scheduledDays: [1, 2, 3, 4, 5],
    color: "#2196F3",
    icon: "💪",
    isActive: true,
    createdAt: new Date("2023-09-01"),
    logs: [],
  },
  {
    id: "3",
    userId: "1",
    name: "Reading",
    description: "Read 20 pages",
    category: "Learning",
    targetFrequency: 7,
    scheduledDays: [1, 2, 3, 4, 5, 6, 7],
    color: "#FF9800",
    icon: "📚",
    isActive: true,
    createdAt: new Date("2023-09-15"),
    logs: [],
  },
  {
    id: "4",
    userId: "1",
    name: "Journaling",
    description: "Write in journal before bed",
    category: "Wellness",
    targetFrequency: 7,
    scheduledDays: [1, 2, 3, 4, 5, 6, 7],
    color: "#9C27B0",
    icon: "📝",
    isActive: true,
    createdAt: new Date("2023-10-01"),
    logs: [],
  },
];

// Generate mock habit logs for the past 30 days
const generateMockLogs = () => {
  const logs = [];
  const habitIds = mockHabits.map((habit) => habit.id);
  const today = new Date();

  for (let i = 0; i < 30; i++) {
    const date = subDays(today, i);
    habitIds.forEach((habitId) => {
      // 80% completion rate for demo
      const completed = Math.random() > 0.2;
      if (completed) {
        logs.push({
          id: `log_${habitId}_${format(date, "yyyy-MM-dd")}`,
          habitId,
          userId: "1",
          logDate: format(date, "yyyy-MM-dd"),
          completed: true,
          rating: Math.floor(Math.random() * 3) + 3, // 3-5 rating
          notes: completed ? "Completed successfully" : "",
          duration: habitId === "2" ? 30 : 10,
          createdAt: date,
        });
      }
    });
  }

  return logs;
};

export const mockHabitLogs = generateMockLogs();

// Mock Analytics
export const mockAnalytics = {
  id: "1",
  userId: "1",
  analyticsDate: format(new Date(), "yyyy-MM-dd"),
  generatedAt: new Date(),
  totalHabits: 4,
  activeHabits: 4,
  completedToday: 2,
  weeklyCompletionRate: 75.5,
  monthlyCompletionRate: 82.3,
  currentStreak: 7,
  longestStreak: 14,
  habitStreaks: {
    1: 7,
    2: 5,
    3: 3,
    4: 7,
  },
  bestPerformingHabit: "Morning Meditation",
  needsImprovementHabit: "Exercise",
  categoryPerformance: {
    Wellness: 85.0,
    Fitness: 65.0,
    Learning: 78.0,
  },
  aiInsights: {
    performance:
      "You're maintaining excellent consistency with your wellness habits!",
    suggestion:
      "Try scheduling your exercise routine in the morning to improve consistency.",
    trend: "Your weekly performance is improving - keep up the great work!",
  },
  weeklyTrend: (() => {
    const trend = {};
    const weekStart = startOfWeek(new Date());
    const weekDays = eachDayOfInterval({
      start: weekStart,
      end: new Date(),
    });

    weekDays.forEach((day) => {
      trend[format(day, "yyyy-MM-dd")] = Math.floor(Math.random() * 3) + 1;
    });

    return trend;
  })(),
  timeOfDayPerformance: {
    Morning: 75,
    Afternoon: 45,
    Evening: 60,
    Night: 25,
  },
};

// Mock AI Insights
export const mockAIInsights = {
  performance_analysis:
    "Excellent! You're maintaining outstanding consistency with your habits.",
  performance_level: "high",
  streak_analysis: "Amazing 7-day streak! You're building powerful habits.",
  load_analysis:
    "Good habit variety. Make sure you're maintaining balance across different areas.",
  trend_analysis:
    "You maintain good consistency throughout the week. Great job!",
  optimal_timing:
    "Your most productive time appears to be morning. Schedule important habits during this time.",
};

export const mockRecommendations = {
  primary:
    "You're ready to level up! Consider adding one new habit that aligns with your goals.",
  frequency:
    "Your current frequency targets are working well. Maintain this consistency.",
  weak_category:
    "Your Fitness habits need attention. Try scheduling them at your most productive time.",
  strong_category:
    "Your Wellness habits are going great! Use this success to motivate other areas.",
};
