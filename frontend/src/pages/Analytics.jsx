// src/pages/Analytics.jsx
import React, { useState, useEffect } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend,
} from "recharts";
import {
  Calendar,
  TrendingUp,
  Target,
  Award,
  Clock,
  Zap,
  Activity,
  Star,
  TrendingDown,
  RefreshCw,
} from "lucide-react";
import { analyticsApi, habitLogsApi, habitsApi } from "../services/api";
import { useAuth } from "../contexts/AuthContext";
import StatsOverview from "../components/analytics/StatsOverview";
import { Download, FileText } from "lucide-react";
import toast from "react-hot-toast";

const Analytics = () => {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState(null);
  const [habits, setHabits] = useState([]);
  const [recentLogs, setRecentLogs] = useState([]);
  const [timeRange, setTimeRange] = useState("week"); // 'week', 'month', 'all'
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadAnalyticsData();
  }, [timeRange]);

  const loadAnalyticsData = async () => {
    try {
      setLoading(true);
      const [analyticsData, habitsData, logsData] = await Promise.all([
        analyticsApi.getAnalytics(user.id),
        habitsApi.getHabits(user.id),
        habitLogsApi.getLogsByDateRange(
          user.id,
          getStartDate(timeRange),
          new Date().toISOString().split("T")[0]
        ),
      ]);

      setAnalytics(analyticsData);
      setHabits(habitsData);
      setRecentLogs(logsData);
    } catch (error) {
      console.error("Error loading analytics:", error);
    } finally {
      setLoading(false);
    }
  };

  const refreshData = async () => {
    setRefreshing(true);
    await loadAnalyticsData();
    setRefreshing(false);
  };

  const getStartDate = (range) => {
    const today = new Date();
    switch (range) {
      case "week":
        return new Date(today.setDate(today.getDate() - 7))
          .toISOString()
          .split("T")[0];
      case "month":
        return new Date(today.setDate(today.getDate() - 30))
          .toISOString()
          .split("T")[0];
      case "all":
        return "2023-01-01"; // Arbitrary start date
      default:
        return new Date(today.setDate(today.getDate() - 7))
          .toISOString()
          .split("T")[0];
    }
  };

  // Prepare data for charts
  const getWeeklyTrendData = () => {
    if (!analytics?.weeklyTrend) return [];

    return Object.entries(analytics.weeklyTrend).map(([date, completions]) => ({
      date: new Date(date).toLocaleDateString("en-US", { weekday: "short" }),
      completions,
      fullDate: new Date(date).toLocaleDateString(),
    }));
  };

  const getCategoryPerformanceData = () => {
    if (!analytics?.categoryPerformance) return [];

    return Object.entries(analytics.categoryPerformance).map(
      ([name, value]) => ({
        name,
        value: Math.round(value),
        count: habits.filter((h) => h.category === name).length,
      })
    );
  };

  const getHabitPerformanceData = () => {
    return habits.map((habit) => {
      const habitLogs = recentLogs.filter(
        (log) => log.habitId === habit.id && log.completed
      );
      const totalPossible = Math.floor((habits.length * 7) / 7); // Simplified calculation
      const completionRate =
        totalPossible > 0
          ? Math.min((habitLogs.length / totalPossible) * 100, 100)
          : 0;

      return {
        name: habit.name,
        completionRate: Math.round(completionRate),
        completed: habitLogs.length,
        icon: habit.icon,
        color: habit.color,
      };
    });
  };

  const getDailyCompletionData = () => {
    // Generate last 7 days data
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split("T")[0];

      const dayLogs = recentLogs.filter(
        (log) => log.logDate === dateStr && log.completed
      );
      const totalHabits = habits.length;
      const completionRate =
        totalHabits > 0 ? (dayLogs.length / totalHabits) * 100 : 0;

      days.push({
        date: date.toLocaleDateString("en-US", { weekday: "short" }),
        completionRate: Math.round(completionRate),
        completions: dayLogs.length,
        fullDate: date.toLocaleDateString(),
      });
    }

    return days;
  };

  const getTimeOfDayData = () => {
    if (!analytics?.timeOfDayPerformance) return [];

    return Object.entries(analytics.timeOfDayPerformance).map(
      ([time, percentage]) => ({
        time,
        percentage,
        label: `${time} (${percentage}%)`,
      })
    );
  };
  const getPatternInsights = () => {
    if (!analytics) return [];

    return [
      {
        id: 1,
        type: "positive",
        title: "Morning Consistency",
        description: "You complete 85% of your morning habits before 10 AM",
        impact: "high",
        metrics: {
          completionRate: 85,
          timeFrame: "6 AM - 10 AM",
          habits: ["Meditation", "Exercise", "Reading"],
        },
      },
      {
        id: 2,
        type: "improvement",
        title: "Weekend Dip",
        description: "Your completion rate drops by 35% on weekends",
        impact: "medium",
        metrics: {
          dropRate: 35,
          comparison: "vs weekdays",
          affectedHabits: ["Exercise", "Learning"],
        },
      },
    ];
  };

  const COLORS = [
    "#3B82F6",
    "#10B981",
    "#F59E0B",
    "#EF4444",
    "#8B5CF6",
    "#EC4899",
    "#06B6D4",
  ];

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-sm">
          <p className="font-semibold text-gray-900">{label}</p>
          {payload.map((entry, index) => (
            <p key={index} style={{ color: entry.color }} className="text-sm">
              {entry.name}: {entry.value}%
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading analytics...</p>
        </div>
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Activity className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No analytics data
          </h3>
          <p className="text-gray-600 mb-4">
            Start tracking habits to see your analytics.
          </p>
          <button
            onClick={refreshData}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh Data
          </button>
        </div>
      </div>
    );
  }

  const exportAnalyticsReport = () => {
    if (!analytics) {
      toast.error("No analytics data to export");
      return;
    }

    const reportData = {
      generatedAt: new Date().toISOString(),
      user: user?.firstName + " " + user?.lastName,
      period: `Last ${
        timeRange === "week" ? "7" : timeRange === "month" ? "30" : "All"
      } days`,
      summary: {
        totalHabits: analytics.totalHabits,
        activeHabits: analytics.activeHabits,
        weeklyCompletionRate: analytics.weeklyCompletionRate,
        monthlyCompletionRate: analytics.monthlyCompletionRate,
        currentStreak: analytics.currentStreak,
        longestStreak: analytics.longestStreak,
      },
      habitPerformance: getHabitPerformanceData(),
      categoryPerformance: getCategoryPerformanceData(),
      weeklyTrend: getWeeklyTrendData(),
      insights: {
        bestPerformingHabit: analytics.bestPerformingHabit,
        needsImprovementHabit: analytics.needsImprovementHabit,
        patterns: getPatternInsights(),
      },
    };

    // Create and download JSON file
    const dataStr = JSON.stringify(reportData, null, 2);
    const dataBlob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `habit-analytics-report-${
      new Date().toISOString().split("T")[0]
    }.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast.success("Analytics report exported successfully!");
  };

  const exportPDFReport = () => {
    if (!analytics) {
      toast.error("No analytics data to export");
      return;
    }

    // Create a simple PDF-like report using window.print() and custom styling
    const printWindow = window.open("", "_blank");
    const reportContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Habit Analytics Report</title>
      <style>
        body { font-family: Arial, sans-serif; margin: 40px; color: #333; }
        .header { text-align: center; border-bottom: 2px solid #3B82F6; padding-bottom: 20px; margin-bottom: 30px; }
        .header h1 { color: #3B82F6; margin: 0; }
        .header .subtitle { color: #666; font-size: 16px; }
        .section { margin-bottom: 30px; }
        .section h2 { color: #3B82F6; border-bottom: 1px solid #ddd; padding-bottom: 10px; }
        .stats-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 15px; margin: 20px 0; }
        .stat-card { background: #f8fafc; padding: 15px; border-radius: 8px; border-left: 4px solid #3B82F6; }
        .stat-value { font-size: 24px; font-weight: bold; color: #1e293b; }
        .stat-label { color: #64748b; font-size: 14px; }
        .table { width: 100%; border-collapse: collapse; margin: 20px 0; }
        .table th, .table td { padding: 12px; text-align: left; border-bottom: 1px solid #ddd; }
        .table th { background: #f1f5f9; color: #475569; }
        .insight-positive { color: #059669; background: #ecfdf5; padding: 10px; border-radius: 6px; margin: 5px 0; }
        .insight-improvement { color: #dc2626; background: #fef2f2; padding: 10px; border-radius: 6px; margin: 5px 0; }
        .footer { margin-top: 40px; text-align: center; color: #94a3b8; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>Habit Analytics Report</h1>
        <div class="subtitle">
          Generated for ${user?.firstName} ${
      user?.lastName
    } on ${new Date().toLocaleDateString()}
        </div>
        <div class="subtitle">Period: ${
          timeRange === "week"
            ? "Last 7 days"
            : timeRange === "month"
            ? "Last 30 days"
            : "All time"
        }</div>
      </div>

      <div class="section">
        <h2>Performance Summary</h2>
        <div class="stats-grid">
          <div class="stat-card">
            <div class="stat-value">${analytics.totalHabits}</div>
            <div class="stat-label">Total Habits</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">${analytics.activeHabits}</div>
            <div class="stat-label">Active Habits</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">${Number(analytics.weeklyCompletionRate).toFixed(2)}%</div>
            <div class="stat-label">Weekly Completion Rate</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">${Number(analytics.monthlyCompletionRate).toFixed(2)}%</div>
            <div class="stat-label">Monthly Completion Rate</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">${analytics.currentStreak} days</div>
            <div class="stat-label">Current Streak</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">${analytics.longestStreak} days</div>
            <div class="stat-label">Longest Streak</div>
          </div>
        </div>
      </div>

      <div class="section">
        <h2>Habit Performance</h2>
        <table class="table">
          <thead>
            <tr>
              <th>Habit</th>
              <th>Category</th>
              <th>Completion Rate</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${getHabitPerformanceData()
              .map(
                (habit) => `
              <tr>
                <td>${habit.name}</td>
                <td>${habit.category || "N/A"}</td>
                <td>${Number(habit.completionRate).toFixed(2)}%</td>
                <td>${
                  habit.completionRate >= 80
                    ? "Excellent"
                    : habit.completionRate >= 60
                    ? "Good"
                    : "Needs Improvement"
                }</td>
              </tr>
            `
              )
              .join("")}
          </tbody>
        </table>
      </div>

      <div class="section">
        <h2>Key Insights</h2>
        <div class="insight-positive">
          <strong>Best Performing:</strong> ${analytics.bestPerformingHabit}
        </div>
        <div class="insight-improvement">
          <strong>Needs Attention:</strong> ${analytics.needsImprovementHabit}
        </div>
      </div>

      <div class="section">
        <h2>Weekly Trend</h2>
        <table class="table">
          <thead>
            <tr>
              <th>Day</th>
              <th>Completions</th>
            </tr>
          </thead>
          <tbody>
            ${getWeeklyTrendData()
              .map(
                (day) => `
              <tr>
                <td>${day.date}</td>
                <td>${day.completions}</td>
              </tr>
            `
              )
              .join("")}
          </tbody>
        </table>
      </div>

      <div class="footer">
        Report generated by HabitTracker AI • ${new Date().toLocaleString()}
      </div>
    </body>
    </html>
  `;

    printWindow.document.write(reportContent);
    printWindow.document.close();
    printWindow.focus();

    // Wait for content to load then print
    setTimeout(() => {
      printWindow.print();
      // printWindow.close(); // Uncomment if you want to auto-close after print
    }, 500);

    toast.success("PDF report generated! Check your print dialog.");
  };

  const weeklyTrendData = getWeeklyTrendData();
  const categoryData = getCategoryPerformanceData();
  const habitPerformanceData = getHabitPerformanceData();
  const dailyCompletionData = getDailyCompletionData();
  const timeOfDayData = getTimeOfDayData();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Analytics Dashboard
          </h1>
          <p className="text-gray-600 mt-2">
            Track your habit performance and progress over time
          </p>
        </div>

        <div className="flex items-center space-x-4 mt-4 lg:mt-0">
          {/* Export Dropdown */}
          <div className="relative group">
            <button className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50">
              <Download className="h-4 w-4 mr-2" />
              Export Report
            </button>

            {/* Dropdown Menu */}
            <div className="absolute right-0 top-10 hidden group-hover:block w-48 bg-white rounded-lg shadow-lg border py-1 z-10">
              {/* <button
                onClick={exportAnalyticsReport}
                className="flex items-center space-x-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left"
              >
                <FileText className="h-4 w-4" />
                <span>Export as JSON</span>
              </button> */}
              <button
                onClick={exportPDFReport}
                className="flex items-center space-x-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left"
              >
                <FileText className="h-4 w-4" />
                <span>Export as PDF</span>
              </button>
            </div>
          </div>

          {/* Time Range Selector */}
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="week">Last 7 Days</option>
            <option value="month">Last 30 Days</option>
            <option value="all">All Time</option>
          </select>

          <button
            onClick={refreshData}
            disabled={refreshing}
            className="inline-flex items-center px-3 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw
              className={`h-4 w-4 mr-2 ${refreshing ? "animate-spin" : ""}`}
            />
            Refresh
          </button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatsOverview
          title="Weekly Completion"
          value={`${Number(analytics.weeklyCompletionRate).toFixed(2)}%`}
          subtitle="this week"
          icon={TrendingUp}
          color="blue"
          trend={
            analytics.weeklyCompletionRate > analytics.monthlyCompletionRate
              ? "up"
              : "down"
          }
        />
        <StatsOverview
          title="Monthly Completion"
          value={`${Number(analytics.monthlyCompletionRate).toFixed(2)}%`}
          subtitle="this month"
          icon={Calendar}
          color="green"
        />
        <StatsOverview
          title="Current Streak"
          value={analytics.currentStreak}
          subtitle="days"
          icon={Award}
          color="purple"
        />
        <StatsOverview
          title="Active Habits"
          value={analytics.activeHabits}
          subtitle="total"
          icon={Target}
          color="orange"
        />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Weekly Completion Trend */}
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">
              Weekly Completion Trend
            </h3>
            <div className="flex items-center text-sm text-green-600">
              <TrendingUp className="h-4 w-4 mr-1" />
              {analytics.weeklyCompletionRate > analytics.monthlyCompletionRate
                ? "Improving"
                : "Stable"}
            </div>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={weeklyTrendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis
                dataKey="date"
                tick={{ fill: "#6B7280" }}
                axisLine={false}
              />
              <YAxis tick={{ fill: "#6B7280" }} axisLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar
                dataKey="completions"
                fill="#3B82F6"
                radius={[4, 4, 0, 0]}
                name="Completions"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Category Performance */}
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Performance by Category
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={categoryData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value }) => `${name}: ${value}%`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {categoryData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Second Row Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Daily Completion Rate */}
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Daily Completion Rate
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={dailyCompletionData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis
                dataKey="date"
                tick={{ fill: "#6B7280" }}
                axisLine={false}
              />
              <YAxis
                tick={{ fill: "#6B7280" }}
                axisLine={false}
                domain={[0, 100]}
              />
              <Tooltip content={<CustomTooltip />} />
              <Line
                type="monotone"
                dataKey="completionRate"
                stroke="#10B981"
                strokeWidth={3}
                dot={{ fill: "#10B981", strokeWidth: 2, r: 4 }}
                name="Completion Rate"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Time of Day Performance */}
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Best Time of Day
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={timeOfDayData} layout="vertical">
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#f0f0f0"
                horizontal={false}
              />
              <XAxis
                type="number"
                domain={[0, 100]}
                tick={{ fill: "#6B7280" }}
                axisLine={false}
              />
              <YAxis
                type="category"
                dataKey="time"
                tick={{ fill: "#6B7280" }}
                axisLine={false}
                width={80}
              />
              <Tooltip />
              <Bar
                dataKey="percentage"
                fill="#8B5CF6"
                radius={[0, 4, 4, 0]}
                name="Success Rate"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Habit Performance Details */}
      {/* Habit Performance Details */}
      <div className="bg-white p-6 rounded-lg shadow-sm border mb-8">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">
          Habit Performance Details
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {habitPerformanceData && habitPerformanceData.length > 0 ? (
            habitPerformanceData.map((habit, index) => (
              <div
                key={habit.name || index}
                className="border rounded-lg p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    <span className="text-xl">{habit.icon || "📊"}</span>
                    <h4 className="font-medium text-gray-900 truncate">
                      {habit.name || "Unnamed Habit"}
                    </h4>
                  </div>
                  <div
                    className={`flex items-center text-sm ${
                      habit.completionRate >= 80
                        ? "text-green-600"
                        : habit.completionRate >= 60
                        ? "text-yellow-600"
                        : "text-red-600"
                    }`}
                  >
                    {habit.completionRate >= 80 ? (
                      <Star className="h-4 w-4 mr-1" />
                    ) : habit.completionRate >= 60 ? (
                      <TrendingUp className="h-4 w-4 mr-1" />
                    ) : (
                      <TrendingDown className="h-4 w-4 mr-1" />
                    )}
                    {habit.completionRate ? Number(habit.completionRate).toFixed(2) : '0.00'}%
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>Completion Rate</span>
                    <span className="font-medium">
                      {habit.completionRate ? Number(habit.completionRate).toFixed(2) : '0.00'}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${
                        (habit.completionRate || 0) >= 80
                          ? "bg-green-500"
                          : (habit.completionRate || 0) >= 60
                          ? "bg-yellow-500"
                          : "bg-red-500"
                      }`}
                      style={{ width: `${habit.completionRate || 0}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>Completed</span>
                    <span className="font-medium">
                      {habit.completed || 0} times
                    </span>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-3 text-center py-8">
              <Target className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <h4 className="text-lg font-medium text-gray-900 mb-2">
                No habit data available
              </h4>
              <p className="text-gray-600">
                Start tracking habits to see performance details.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Insights and Recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Performance Summary */}
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <Activity className="h-5 w-5 mr-2 text-blue-600" />
            Performance Summary
          </h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
              <span className="text-gray-700">Best Performing Habit</span>
              <span className="font-semibold text-green-600">
                {analytics.bestPerformingHabit}
              </span>
            </div>
            <div className="flex justify-between items-center p-3 bg-orange-50 rounded-lg">
              <span className="text-gray-700">Needs Improvement</span>
              <span className="font-semibold text-orange-600">
                {analytics.needsImprovementHabit}
              </span>
            </div>
            <div className="flex justify-between items-center p-3 bg-purple-50 rounded-lg">
              <span className="text-gray-700">Longest Streak</span>
              <span className="font-semibold text-purple-600">
                {analytics.longestStreak} days
              </span>
            </div>
            <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
              <span className="text-gray-700">Overall Consistency</span>
              <span className="font-semibold text-green-600">
                {analytics.weeklyCompletionRate > 70
                  ? "Excellent"
                  : analytics.weeklyCompletionRate > 50
                  ? "Good"
                  : "Needs Work"}
              </span>
            </div>
          </div>
        </div>

        {/* Streak Analysis */}
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <Zap className="h-5 w-5 mr-2 text-yellow-600" />
            Streak Analysis
          </h3>
          <div className="space-y-4">
            <div className="text-center py-4">
              <div className="text-3xl font-bold text-gray-900 mb-2">
                {analytics.currentStreak} days
              </div>
              <p className="text-gray-600">Current streak</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <div className="text-xl font-semibold text-gray-900">
                  {analytics.longestStreak}
                </div>
                <div className="text-sm text-gray-600">Longest Streak</div>
              </div>
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <div className="text-xl font-semibold text-gray-900">
                  {
                    Object.values(analytics.habitStreaks || {}).filter(
                      (streak) => streak > 0
                    ).length
                  }
                </div>
                <div className="text-sm text-gray-600">Active Streaks</div>
              </div>
            </div>

            {/* Streak Progress */}
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Weekly Streak Progress</span>
                <span className="font-medium text-gray-900">
                  {Math.min(analytics.currentStreak, 7)}/7 days
                </span>
              </div>
              <div className="flex space-x-1">
                {[...Array(7)].map((_, index) => (
                  <div
                    key={index}
                    className={`h-2 flex-1 rounded-full ${
                      index < Math.min(analytics.currentStreak, 7)
                        ? "bg-yellow-500"
                        : "bg-gray-200"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Tips */}
      <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-blue-900 mb-3">
          💡 Quick Tips
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm text-blue-800">
          <div className="flex items-start space-x-2">
            <Clock className="h-4 w-4 mt-0.5 flex-shrink-0" />
            <span>
              Schedule habits at your most productive time (
              {timeOfDayData[0]?.time})
            </span>
          </div>
          <div className="flex items-start space-x-2">
            <Target className="h-4 w-4 mt-0.5 flex-shrink-0" />
            <span>
              Focus on your weakest habit: {analytics.needsImprovementHabit}
            </span>
          </div>
          <div className="flex items-start space-x-2">
            <TrendingUp className="h-4 w-4 mt-0.5 flex-shrink-0" />
            <span>
              Maintain your {analytics.currentStreak}-day streak for better
              results
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
