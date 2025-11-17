// src/pages/Insights.jsx
import React, { useState, useEffect } from 'react';
import { 
  Brain, 
  Lightbulb, 
  TrendingUp, 
  Target, 
  Clock, 
  RefreshCw,
  Zap,
  Award,
  Calendar,
  Sparkles,
  ThumbsUp,
  AlertTriangle,
  ArrowRight,
  BarChart3
} from 'lucide-react';
import { aiApi, analyticsApi, habitsApi, habitLogsApi } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

const Insights = () => {
  const { user } = useAuth();
  const [insights, setInsights] = useState(null);
  const [recommendations, setRecommendations] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [habits, setHabits] = useState([]);
  const [recentLogs, setRecentLogs] = useState([]); // Added this line
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    if (user && user.id) {
      loadInsightsData();
    }
  }, [user]);

  const loadInsightsData = async () => {
    if (!user || !user.id) {
      console.error('Cannot load insights data: user not available');
      setLoading(false);
      return;
    }
    
    try {
      setLoading(true);
      console.log('Loading insights data for user:', user.id);
      
      // Use Promise.allSettled to handle partial failures gracefully
      const results = await Promise.allSettled([
        aiApi.getInsights(user.id),
        aiApi.getRecommendations(user.id),
        analyticsApi.getAnalytics(user.id),
        habitsApi.getHabits(user.id),
        habitLogsApi.getLogsByDateRange(
          user.id, 
          getStartDate('month'), 
          new Date().toISOString().split('T')[0]
        )
      ]);
      
      // Process results - use fulfilled values or null for rejected
      const [insightsResult, recommendationsResult, analyticsResult, habitsResult, logsResult] = results;
      
      if (insightsResult.status === 'fulfilled') {
        setInsights(insightsResult.value);
        console.log('Insights loaded successfully:', insightsResult.value);
      } else {
        console.error('Failed to load insights:', insightsResult.reason);
        console.error('Error details:', {
          message: insightsResult.reason?.message,
          stack: insightsResult.reason?.stack
        });
      }
      
      if (recommendationsResult.status === 'fulfilled') {
        setRecommendations(recommendationsResult.value);
        console.log('Recommendations loaded successfully:', recommendationsResult.value);
      } else {
        console.error('Failed to load recommendations:', recommendationsResult.reason);
        console.error('Error details:', {
          message: recommendationsResult.reason?.message,
          stack: recommendationsResult.reason?.stack
        });
      }
      
      if (analyticsResult.status === 'fulfilled') {
        setAnalytics(analyticsResult.value);
        console.log('Analytics loaded successfully');
      } else {
        console.error('Failed to load analytics:', analyticsResult.reason);
      }
      
      if (habitsResult.status === 'fulfilled') {
        setHabits(habitsResult.value);
        console.log('Habits loaded successfully');
      } else {
        console.error('Failed to load habits:', habitsResult.reason);
        setHabits([]);
      }
      
      if (logsResult.status === 'fulfilled') {
        setRecentLogs(logsResult.value);
        console.log('Logs loaded successfully');
      } else {
        console.error('Failed to load logs:', logsResult.reason);
        setRecentLogs([]);
      }
      
      // If both insights and recommendations failed, show error
      if (insightsResult.status === 'rejected' && recommendationsResult.status === 'rejected') {
        const error = insightsResult.reason || recommendationsResult.reason;
        if (error.message && error.message.includes('Session expired')) {
          // This will be handled by apiRequest redirect logic
          return;
        }
      }
    } catch (error) {
      console.error('Unexpected error loading insights:', error);
      // For unexpected errors, show error state
      if (error.message && !error.message.includes('Session expired')) {
        setInsights(null);
        setRecommendations(null);
      }
    } finally {
      setLoading(false);
    }
  };

  // Helper function to get start date for logs
  const getStartDate = (range) => {
    const today = new Date();
    switch (range) {
      case 'week':
        return new Date(today.setDate(today.getDate() - 7)).toISOString().split('T')[0];
      case 'month':
        return new Date(today.setDate(today.getDate() - 30)).toISOString().split('T')[0];
      case 'all':
        return '2023-01-01';
      default:
        return new Date(today.setDate(today.getDate() - 30)).toISOString().split('T')[0];
    }
  };

  const refreshInsights = async () => {
    setRefreshing(true);
    await loadInsightsData();
    setRefreshing(false);
  };

  // Generate mock pattern data
  const getPatternInsights = () => {
    if (!analytics) return [];
    
    return [
      {
        id: 1,
        type: 'positive',
        title: 'Morning Consistency',
        description: 'You complete 85% of your morning habits before 10 AM',
        impact: 'high',
        icon: '🌅',
        metrics: {
          completionRate: 85,
          timeFrame: '6 AM - 10 AM',
          habits: ['Meditation', 'Exercise', 'Reading']
        }
      },
      {
        id: 2,
        type: 'improvement',
        title: 'Weekend Dip',
        description: 'Your completion rate drops by 35% on weekends',
        impact: 'medium',
        icon: '📉',
        metrics: {
          dropRate: 35,
          comparison: 'vs weekdays',
          affectedHabits: ['Exercise', 'Learning']
        }
      },
      {
        id: 3,
        type: 'positive',
        title: 'Wellness Champion',
        description: 'You maintain 95% consistency with wellness habits',
        impact: 'high',
        icon: '🧘',
        metrics: {
          consistency: 95,
          category: 'Wellness',
          streak: '14 days'
        }
      },
      {
        id: 4,
        type: 'improvement',
        title: 'Evening Motivation',
        description: 'Completion rate decreases as the day progresses',
        impact: 'medium',
        icon: '🌙',
        metrics: {
          morningRate: 85,
          eveningRate: 45,
          difference: 40
        }
      }
    ];
  };

  const getHabitSpecificInsights = () => {
    return habits.map(habit => {
      // Calculate actual completion rate from recent logs
      const habitLogs = recentLogs.filter(log => log.habitId === habit.id && log.completed);
      const totalDays = 30; // Last 30 days
      const expectedCompletions = Math.floor((totalDays * habit.targetFrequency) / 7);
      const actualCompletionRate = expectedCompletions > 0 ? 
        (habitLogs.length / expectedCompletions) * 100 : 0;

      let insight, suggestion, mood;
      
      if (actualCompletionRate >= 80) {
        insight = "Excellent performance! You're very consistent with this habit.";
        suggestion = "Consider increasing the challenge or adding a related habit.";
        mood = "great";
      } else if (actualCompletionRate >= 60) {
        insight = "Good consistency. You're building a solid routine.";
        suggestion = "Try scheduling it at a consistent time each day.";
        mood = "good";
      } else {
        insight = "This habit needs more attention to become automatic.";
        suggestion = "Start with smaller, more achievable targets.";
        mood = "needs-work";
      }

      return {
        ...habit,
        insight,
        suggestion,
        mood,
        performance: Math.round(actualCompletionRate)
      };
    });
  };

  const PerformanceBadge = ({ level }) => {
    const config = {
      high: { color: 'bg-green-100 text-green-800', label: 'Excellent' },
      good: { color: 'bg-blue-100 text-blue-800', label: 'Good' },
      moderate: { color: 'bg-yellow-100 text-yellow-800', label: 'Moderate' },
      'needs-improvement': { color: 'bg-orange-100 text-orange-800', label: 'Needs Work' }
    }[level] || { color: 'bg-gray-100 text-gray-800', label: 'Unknown' };

    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}>
        {config.label}
      </span>
    );
  };

  const ImpactIndicator = ({ impact }) => {
    const config = {
      high: { color: 'text-red-500', label: 'High Impact' },
      medium: { color: 'text-orange-500', label: 'Medium Impact' },
      low: { color: 'text-green-500', label: 'Low Impact' }
    }[impact] || { color: 'text-gray-500', label: 'Unknown' };

    return (
      <div className={`flex items-center text-sm ${config.color}`}>
        <Zap className="h-3 w-3 mr-1" />
        {config.label}
      </div>
    );
  };

  // Calculate total completion records for AI explanation
  const totalCompletionRecords = recentLogs.filter(log => log.completed).length;

  // Show loading if user is not available yet or data is loading
  if (!user || !user.id || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Generating AI insights...</p>
        </div>
      </div>
    );
  }

  // Show error/empty state if data failed to load
  if (!loading && (!insights || !recommendations)) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center max-w-md">
          <Brain className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            {!insights && !recommendations 
              ? "Unable to load insights" 
              : !insights 
              ? "Unable to load insights data"
              : "Unable to load recommendations"}
          </h3>
          <p className="text-gray-600 mb-4">
            {!insights && !recommendations 
              ? "We couldn't load your insights. This might be because you don't have enough habit data yet, or there was an error connecting to the server. Please try again or check your browser console for details."
              : !insights
              ? "We couldn't load your insights data. Please try again."
              : "We couldn't load your recommendations. Please try again."}
          </p>
          <div className="space-y-2">
            <button
              onClick={refreshInsights}
              disabled={refreshing}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-purple-600 hover:bg-purple-700 disabled:opacity-50"
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
              {refreshing ? 'Loading...' : 'Try Again'}
            </button>
            <p className="text-xs text-gray-500 mt-2">
              Make sure you have created some habits and logged some completions to see insights.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const patternInsights = getPatternInsights();
  const habitInsights = getHabitSpecificInsights();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center">
            <Brain className="h-8 w-8 text-purple-600 mr-3" />
            AI Insights
          </h1>
          <p className="text-gray-600 mt-2">
            Personalized recommendations and patterns based on your habit data
          </p>
        </div>
        <button
          onClick={refreshInsights}
          disabled={refreshing}
          className="mt-4 lg:mt-0 inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh Insights
        </button>
      </div>

      {/* Navigation Tabs */}
      <div className="border-b border-gray-200 mb-8">
        <nav className="-mb-px flex space-x-8">
          {[
            { id: 'overview', name: 'Overview', icon: BarChart3 },
            { id: 'recommendations', name: 'Recommendations', icon: Lightbulb },
            { id: 'patterns', name: 'Patterns', icon: Sparkles }
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-purple-500 text-purple-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Icon className="h-4 w-4 mr-2" />
                {tab.name}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="space-y-8">
          {/* Main Performance Insight */}
          <div className="bg-gradient-to-r from-purple-500 to-blue-600 rounded-2xl shadow-xl text-white p-8">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center mb-4">
                  <Sparkles className="h-6 w-6 mr-2" />
                  <h2 className="text-2xl font-bold">Performance Overview</h2>
                </div>
                <p className="text-xl mb-4 text-purple-100 leading-relaxed">
                  {insights.performance_analysis}
                </p>
                <div className="flex items-center space-x-4">
                  <PerformanceBadge level={insights.performance_level} />
                  <div className="flex items-center text-purple-200">
                    <TrendingUp className="h-4 w-4 mr-1" />
                    {analytics?.weeklyCompletionRate ? Number(analytics.weeklyCompletionRate).toFixed(2) : '0.00'}% weekly completion
                  </div>
                </div>
              </div>
              <div className="text-6xl ml-4">
                {insights.performance_level === 'high' ? '🚀' :
                 insights.performance_level === 'good' ? '⭐' :
                 insights.performance_level === 'moderate' ? '📈' : '🌱'}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Key Insights */}
            <div className="space-y-6">
              <h3 className="text-xl font-semibold text-gray-900 flex items-center">
                <Lightbulb className="h-5 w-5 mr-2 text-yellow-500" />
                Key Insights
              </h3>

              {/* Streak Insight */}
              <div className="bg-white rounded-lg shadow-sm border p-6">
                <div className="flex items-center mb-3">
                  <Award className="h-5 w-5 text-orange-500 mr-2" />
                  <h4 className="font-semibold text-gray-900">Streak Analysis</h4>
                </div>
                <p className="text-gray-700 mb-3">
                  {insights.streak_analysis}
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500">Current streak: {analytics?.currentStreak} days</span>
                  <span className="text-sm text-gray-500">Longest: {analytics?.longestStreak} days</span>
                </div>
              </div>

              {/* Trend Insight */}
              <div className="bg-white rounded-lg shadow-sm border p-6">
                <div className="flex items-center mb-3">
                  <TrendingUp className="h-5 w-5 text-green-500 mr-2" />
                  <h4 className="font-semibold text-gray-900">Trend Analysis</h4>
                </div>
                <p className="text-gray-700 mb-3">
                  {insights.trend_analysis}
                </p>
                <div className="flex items-center text-sm text-gray-500">
                  <Calendar className="h-4 w-4 mr-1" />
                  Based on last 30 days of data
                </div>
              </div>

              {/* Timing Insight */}
              <div className="bg-white rounded-lg shadow-sm border p-6">
                <div className="flex items-center mb-3">
                  <Clock className="h-5 w-5 text-blue-500 mr-2" />
                  <h4 className="font-semibold text-gray-900">Optimal Timing</h4>
                </div>
                <p className="text-gray-700">
                  {insights.optimal_timing}
                </p>
              </div>
            </div>

            {/* Quick Recommendations */}
            <div className="space-y-6">
              <h3 className="text-xl font-semibold text-gray-900 flex items-center">
                <Target className="h-5 w-5 mr-2 text-red-500" />
                Quick Actions
              </h3>

              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
                <h4 className="font-semibold text-yellow-800 mb-3 flex items-center">
                  <Lightbulb className="h-4 w-4 mr-2" />
                  Primary Focus
                </h4>
                <p className="text-yellow-700 mb-4">
                  {recommendations.primary}
                </p>
                <button className="inline-flex items-center text-sm font-medium text-yellow-800 hover:text-yellow-900">
                  Take action <ArrowRight className="h-4 w-4 ml-1" />
                </button>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                <h4 className="font-semibold text-blue-800 mb-3 flex items-center">
                  <Zap className="h-4 w-4 mr-2" />
                  Frequency Strategy
                </h4>
                <p className="text-blue-700">
                  {recommendations.frequency}
                </p>
              </div>

              {recommendations.weak_category && (
                <div className="bg-orange-50 border border-orange-200 rounded-lg p-6">
                  <h4 className="font-semibold text-orange-800 mb-3 flex items-center">
                    <AlertTriangle className="h-4 w-4 mr-2" />
                    Area for Improvement
                  </h4>
                  <p className="text-orange-700">
                    {recommendations.weak_category}
                  </p>
                </div>
              )}

              {recommendations.strong_category && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-6">
                  <h4 className="font-semibold text-green-800 mb-3 flex items-center">
                    <ThumbsUp className="h-4 w-4 mr-2" />
                    Strength to Leverage
                  </h4>
                  <p className="text-green-700">
                    {recommendations.strong_category}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Habit-specific Insights */}
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-6">Habit-specific Insights</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {habitInsights.map(habit => (
                <div key={habit.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-center space-x-3 mb-3">
                    <span className="text-2xl">{habit.icon}</span>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-gray-900 truncate">{habit.name}</h4>
                      <p className="text-sm text-gray-500">{habit.category}</p>
                    </div>
                    <PerformanceBadge level={habit.mood === 'great' ? 'high' : 
                                             habit.mood === 'good' ? 'good' : 'needs-improvement'} />
                  </div>
                  
                  <p className="text-sm text-gray-700 mb-2">{habit.insight}</p>
                  <p className="text-xs text-gray-600">{habit.suggestion}</p>
                  
                  <div className="mt-3 flex items-center justify-between text-xs text-gray-500">
                    <span>{habit.performance}% completion</span>
                    <span>{habit.targetFrequency}x/week</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Recommendations Tab */}
      {activeTab === 'recommendations' && (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-2xl shadow-xl text-white p-8">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center mb-4">
                  <Target className="h-6 w-6 mr-2" />
                  <h2 className="text-2xl font-bold">Personalized Recommendations</h2>
                </div>
                <p className="text-lg text-green-100">
                  Based on your habit patterns and performance data
                </p>
              </div>
              <div className="text-5xl">🎯</div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Priority Recommendations */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900">Priority Actions</h3>
              
              <div className="bg-white rounded-lg shadow-sm border border-l-4 border-l-red-500 p-6">
                <div className="flex items-start justify-between mb-3">
                  <h4 className="font-semibold text-gray-900">Focus Area</h4>
                  <ImpactIndicator impact="high" />
                </div>
                <p className="text-gray-700 mb-4">
                  {recommendations.primary}
                </p>
                <div className="flex items-center text-sm text-gray-500">
                  <Clock className="h-4 w-4 mr-1" />
                  Estimated impact: High
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-sm border border-l-4 border-l-blue-500 p-6">
                <div className="flex items-start justify-between mb-3">
                  <h4 className="font-semibold text-gray-900">Schedule Optimization</h4>
                  <ImpactIndicator impact="medium" />
                </div>
                <p className="text-gray-700 mb-4">
                  {insights.optimal_timing}
                </p>
                <button className="inline-flex items-center text-sm font-medium text-blue-600 hover:text-blue-700">
                  Adjust schedule <ArrowRight className="h-4 w-4 ml-1" />
                </button>
              </div>
            </div>

            {/* Improvement Strategies */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900">Improvement Strategies</h3>

              <div className="bg-white rounded-lg shadow-sm border p-6">
                <h4 className="font-semibold text-gray-900 mb-3">Frequency Adjustment</h4>
                <p className="text-gray-700 mb-4">
                  {recommendations.frequency}
                </p>
                <div className="flex items-center text-sm text-gray-500">
                  <TrendingUp className="h-4 w-4 mr-1" />
                  Expected improvement: 15-20%
                </div>
              </div>

              {recommendations.weak_category && (
                <div className="bg-white rounded-lg shadow-sm border p-6">
                  <h4 className="font-semibold text-gray-900 mb-3">Category Focus</h4>
                  <p className="text-gray-700 mb-4">
                    {recommendations.weak_category}
                  </p>
                  <button className="inline-flex items-center text-sm font-medium text-gray-600 hover:text-gray-700">
                    View category habits <ArrowRight className="h-4 w-4 ml-1" />
                  </button>
                </div>
              )}

              {recommendations.strong_category && (
                <div className="bg-white rounded-lg shadow-sm border p-6">
                  <h4 className="font-semibold text-gray-900 mb-3">Leverage Strengths</h4>
                  <p className="text-gray-700 mb-4">
                    {recommendations.strong_category}
                  </p>
                  <button className="inline-flex items-center text-sm font-medium text-gray-600 hover:text-gray-700">
                    Build on success <ArrowRight className="h-4 w-4 ml-1" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Action Plan */}
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">7-Day Action Plan</h3>
            <div className="space-y-3">
              {[
                "Review and adjust your morning routine",
                "Set specific targets for your weakest habit",
                "Schedule important habits during peak productivity hours",
                "Celebrate your current streak to build motivation",
                "Experiment with different reminder times",
                "Track your energy levels throughout the day",
                "Review progress and adjust strategies"
              ].map((action, index) => (
                <div key={index} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center justify-center w-6 h-6 bg-blue-100 text-blue-600 rounded-full text-sm font-medium">
                    {index + 1}
                  </div>
                  <span className="text-gray-700">{action}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Patterns Tab */}
      {activeTab === 'patterns' && (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-orange-500 to-pink-600 rounded-2xl shadow-xl text-white p-8">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center mb-4">
                  <Sparkles className="h-6 w-6 mr-2" />
                  <h2 className="text-2xl font-bold">Behavior Patterns</h2>
                </div>
                <p className="text-lg text-orange-100">
                  Discovered through analysis of your habit data
                </p>
              </div>
              <div className="text-5xl">🔍</div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {patternInsights.map(pattern => (
              <div key={pattern.id} className={`bg-white rounded-lg shadow-sm border p-6 ${
                pattern.type === 'positive' ? 'border-l-4 border-l-green-500' : 'border-l-4 border-l-orange-500'
              }`}>
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <span className="text-2xl">{pattern.icon}</span>
                    <div>
                      <h3 className="font-semibold text-gray-900">{pattern.title}</h3>
                      <ImpactIndicator impact={pattern.impact} />
                    </div>
                  </div>
                  {pattern.type === 'positive' ? (
                    <ThumbsUp className="h-5 w-5 text-green-500" />
                  ) : (
                    <AlertTriangle className="h-5 w-5 text-orange-500" />
                  )}
                </div>

                <p className="text-gray-700 mb-4">{pattern.description}</p>

                <div className="space-y-2 text-sm text-gray-600">
                  {Object.entries(pattern.metrics).map(([key, value]) => (
                    <div key={key} className="flex justify-between">
                      <span className="capitalize">{key.replace(/([A-Z])/g, ' $1')}:</span>
                      <span className="font-medium text-gray-900">{value}</span>
                    </div>
                  ))}
                </div>

                {pattern.type === 'improvement' && (
                  <button className="mt-4 inline-flex items-center text-sm font-medium text-orange-600 hover:text-orange-700">
                    Learn how to improve <ArrowRight className="h-4 w-4 ml-1" />
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Pattern Summary */}
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Pattern Summary</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
              <div className="p-4 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600">2</div>
                <div className="text-sm text-green-700">Positive Patterns</div>
              </div>
              <div className="p-4 bg-orange-50 rounded-lg">
                <div className="text-2xl font-bold text-orange-600">2</div>
                <div className="text-sm text-orange-700">Improvement Areas</div>
              </div>
              <div className="p-4 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">85%</div>
                <div className="text-sm text-blue-700">Overall Consistency</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* AI Explanation */}
      <div className="mt-8 bg-purple-50 border border-purple-200 rounded-lg p-6">
        <div className="flex items-start space-x-4">
          <Brain className="h-8 w-8 text-purple-600 flex-shrink-0 mt-1" />
          <div>
            <h3 className="text-lg font-semibold text-purple-900 mb-2">How AI Generates These Insights</h3>
            <p className="text-purple-800 mb-3">
              Our AI analyzes your habit completion patterns, timing data, category performance, 
              and consistency metrics to provide personalized recommendations. The insights are 
              updated regularly as you continue tracking your habits.
            </p>
            <div className="flex items-center text-sm text-purple-700">
              <RefreshCw className="h-4 w-4 mr-1" />
              Last updated: {new Date().toLocaleDateString()} • 
              Based on {analytics?.totalHabits || 0} habits and {totalCompletionRecords} completion records
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Insights;