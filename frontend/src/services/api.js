// src/services/api.js
// Use environment variable if available, otherwise fallback to localhost
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

// Helper function to get auth token
const getToken = () => {
  return localStorage.getItem('token');
};

// Helper function to make API requests
const apiRequest = async (endpoint, options = {}) => {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: 'An error occurred' }));
      
      // Handle 401 Unauthorized - token expired or invalid
      // But don't redirect if we're already on login/register pages
      if (response.status === 401) {
        const currentPath = window.location.pathname;
        const isAuthPage = currentPath === '/login' || currentPath === '/register';
        
        // Check if the error message indicates a truly invalid token
        const errorMessage = errorData.error || errorData.message || '';
        const isTokenInvalid = errorMessage.includes('Invalid JWT') || 
                               errorMessage.includes('expired') ||
                               errorMessage.includes('No token found');
        
        // Only clear token and redirect if:
        // 1. We're not on auth pages
        // 2. The error indicates the token is actually invalid (not just a transient error)
        if (!isAuthPage && isTokenInvalid) {
          console.warn('Token is invalid, clearing and redirecting to login');
          localStorage.removeItem('token');
          window.location.href = '/login';
        } else if (!isAuthPage) {
          // For other 401 errors, log but don't clear token immediately
          console.warn('Received 401 error but token may still be valid:', errorMessage);
        }
        
        throw new Error(errorData.error || errorData.message || 'Session expired. Please login again.');
      }
      
      // Handle validation errors
      if (errorData.errors) {
        const firstError = Object.values(errorData.errors)[0];
        throw new Error(firstError || errorData.message || errorData.error || 'Validation failed');
      }
      throw new Error(errorData.error || errorData.message || `HTTP error! status: ${response.status}`);
    }

    return response.json();
  } catch (error) {
    // Handle network errors
    if (error instanceof TypeError && error.message === 'Failed to fetch') {
      throw new Error('Cannot connect to server. Please make sure the backend is running on http://localhost:8080');
    }
    // Re-throw other errors
    throw error;
  }
};

// Auth API
export const authApi = {
  login: async (credentials) => {
    return apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  },

  register: async (userData) => {
    // Remove confirmPassword before sending
    const { confirmPassword, ...data } = userData;
    return apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  getCurrentUser: async () => {
    return apiRequest('/auth/me');
  },
};

// Habits API
export const habitsApi = {
  getHabits: async (userId) => {
    const habits = await apiRequest('/habits');
    // Map backend response to frontend format
    return habits.map(habit => ({
      ...habit,
      userId: habit.user?.id || userId,
      id: String(habit.id),
    }));
  },

  getHabit: async (id) => {
    const habit = await apiRequest(`/habits/${id}`);
    return {
      ...habit,
      id: String(habit.id),
      userId: habit.user?.id,
    };
  },

  createHabit: async (habitData) => {
    const habit = await apiRequest('/habits', {
      method: 'POST',
      body: JSON.stringify(habitData),
    });
    return {
      ...habit,
      id: String(habit.id),
      userId: habit.user?.id,
    };
  },

  updateHabit: async (id, updates) => {
    const habit = await apiRequest(`/habits/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
    return {
      ...habit,
      id: String(habit.id),
      userId: habit.user?.id,
    };
  },

  deleteHabit: async (id) => {
    await apiRequest(`/habits/${id}`, {
      method: 'DELETE',
    });
    return { success: true };
  },
};

// Habit Logs API
export const habitLogsApi = {
  getLogs: async (userId) => {
    const logs = await apiRequest('/habit-logs');
    return logs.map(log => ({
      ...log,
      id: String(log.id),
      habitId: String(log.habit?.id || log.habitId),
      userId: String(log.user?.id || log.userId || userId),
      logDate: log.logDate,
    }));
  },

  logCompletion: async (habitId, logData) => {
    const log = await apiRequest(`/habit-logs/${habitId}`, {
      method: 'POST',
      body: JSON.stringify(logData),
    });
    return {
      ...log,
      id: String(log.id),
      habitId: String(log.habit?.id || log.habitId),
      userId: String(log.user?.id || log.userId),
      logDate: log.logDate,
    };
  },

  getLogsByDateRange: async (userId, startDate, endDate) => {
    const logs = await apiRequest(
      `/habit-logs/range?startDate=${startDate}&endDate=${endDate}`
    );
    return logs.map(log => ({
      ...log,
      id: String(log.id),
      habitId: String(log.habit?.id || log.habitId),
      userId: String(log.user?.id || log.userId || userId),
      logDate: log.logDate,
    }));
  },
};

// Analytics API
export const analyticsApi = {
  getAnalytics: async (userId) => {
    const analytics = await apiRequest('/analytics');
    return {
      ...analytics,
      id: String(analytics.id),
      userId: String(analytics.user?.id || analytics.userId || userId),
    };
  },

  generateAnalytics: async (userId) => {
    const analytics = await apiRequest('/analytics/generate', {
      method: 'POST',
    });
    return {
      ...analytics,
      id: String(analytics.id),
      userId: String(analytics.user?.id || analytics.userId || userId),
    };
  },
};

// AI API
export const aiApi = {
  getInsights: async (userId) => {
    return apiRequest('/insights');
  },

  getRecommendations: async (userId) => {
    return apiRequest('/insights/recommendations');
  },
};

