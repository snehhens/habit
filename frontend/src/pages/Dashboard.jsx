// src/pages/Dashboard.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  TrendingUp, 
  Calendar, 
  Target,
  Award,
  Clock,
  BarChart3
} from 'lucide-react';
import { habitsApi, analyticsApi, habitLogsApi } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import HabitCard from '../components/habits/HabitCard';
import StatsOverview from '../components/analytics/StatsOverview';
import StreakCounter from '../components/analytics/StreakCounter';

const Dashboard = () => {
  const { user } = useAuth();
  const [habits, setHabits] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [todayLogs, setTodayLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user && user.id) {
      loadDashboardData();
    }
  }, [user]);

  const loadDashboardData = async () => {
    if (!user || !user.id) {
      console.error('Cannot load dashboard data: user not available');
      return;
    }
    
    try {
      const [habitsData, analyticsData, logsData] = await Promise.all([
        habitsApi.getHabits(user.id),
        analyticsApi.getAnalytics(user.id),
        habitLogsApi.getLogsByDateRange(user.id, 
          new Date().toISOString().split('T')[0], 
          new Date().toISOString().split('T')[0]
        )
      ]);
      
      setHabits(habitsData.slice(0, 4)); // Show only 4 habits on dashboard
      setAnalytics(analyticsData);
      setTodayLogs(logsData);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleHabitCompletion = async (habitId, completed) => {
    try {
      const today = new Date().toISOString().split('T')[0];
      await habitLogsApi.logCompletion(habitId, {
        logDate: today,
        completed,
        rating: completed ? 5 : null,
        notes: completed ? 'Completed from dashboard' : 'Skipped'
      });
      
      // Regenerate analytics to get updated counts
      await analyticsApi.generateAnalytics(user.id);
      
      // Reload data to reflect changes
      await loadDashboardData();
    } catch (error) {
      console.error('Error updating habit completion:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Welcome Section */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          Welcome back, {user?.firstName}!
        </h1>
        <p className="text-gray-600 mt-2">
          Here's your habit tracking overview for today.
        </p>
      </div>

      {/* Stats Grid */}
      {analytics && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatsOverview
            title="Today's Progress"
            value={`${analytics.completedToday}/${analytics.activeHabits}`}
            subtitle="habits completed"
            icon={Target}
            color="blue"
          />
          <StatsOverview
            title="Current Streak"
            value={analytics.currentStreak}
            subtitle="days in a row"
            icon={Award}
            color="green"
          />
          <StatsOverview
            title="Weekly Rate"
            value={`${Number(analytics.weeklyCompletionRate).toFixed(2)}%`}
            subtitle="completion rate"
            icon={TrendingUp}
            color="purple"
          />
          <StatsOverview
            title="Total Habits"
            value={analytics.totalHabits}
            subtitle="active habits"
            icon={BarChart3}
            color="orange"
          />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Today's Habits */}
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">Today's Habits</h2>
            <Link
              to="/habits"
              className="text-blue-600 hover:text-blue-700 font-medium"
            >
              View All
            </Link>
          </div>
          
          <div className="space-y-4">
            {habits.map(habit => {
              const todayLog = todayLogs.find(log => 
                log.habitId === habit.id && log.completed
              );
              
              return (
                <HabitCard
                  key={habit.id}
                  habit={habit}
                  completed={!!todayLog}
                  onToggleCompletion={(completed) => 
                    handleHabitCompletion(habit.id, completed)
                  }
                  showActions={true}
                />
              );
            })}
            
            {habits.length === 0 && (
              <div className="text-center py-12">
                <Target className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-4 text-lg font-medium text-gray-900">No habits yet</h3>
                <p className="mt-2 text-gray-600">
                  Get started by creating your first habit!
                </p>
                <Link
                  to="/habits"
                  className="mt-4 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700"
                >
                  Create Habit
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Streak Counter */}
          {analytics && (
            <StreakCounter
              currentStreak={analytics.currentStreak}
              longestStreak={analytics.longestStreak}
            />
          )}

          {/* Quick Stats */}
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Quick Stats
            </h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Best Habit</span>
                <span className="font-medium text-gray-900">
                  {analytics?.bestPerformingHabit}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Needs Attention</span>
                <span className="font-medium text-gray-900">
                  {analytics?.needsImprovementHabit}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Monthly Rate</span>
                <span className="font-medium text-green-600">
                  {analytics?.monthlyCompletionRate ? Number(analytics.monthlyCompletionRate).toFixed(2) : '0.00'}%
                </span>
              </div>
            </div>
          </div>

          {/* AI Insights Preview */}
          <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg shadow-sm p-6 text-white">
            <h3 className="text-lg font-semibold mb-2">AI Insights</h3>
            <p className="text-blue-100 mb-4">
              Get personalized recommendations based on your habit patterns
            </p>
            <Link
              to="/insights"
              className="inline-flex items-center px-4 py-2 bg-white text-blue-600 text-sm font-medium rounded-md hover:bg-blue-50 transition-colors"
            >
              View Insights
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;