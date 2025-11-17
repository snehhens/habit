// src/services/mockApi.js
import { 
  mockUsers, 
  mockHabits, 
  mockHabitLogs, 
  mockAnalytics, 
  mockAIInsights, 
  mockRecommendations 
} from './mockData';

// Simulate API delay
const delay = (ms = 500) => new Promise(resolve => setTimeout(resolve, ms));

// Auth API
export const authApi = {
  login: async (credentials) => {
    await delay();
    const user = mockUsers.find(u => u.username === credentials.username);
    if (user) {
      return {
        token: 'mock_jwt_token',
        user: { ...user, password: undefined }
      };
    }
    throw new Error('Invalid credentials');
  },

  register: async (userData) => {
    await delay();
    
    // Check if username already exists
    if (mockUsers.find(u => u.username === userData.username)) {
      throw new Error('Username already exists');
    }
    
    // Check if email already exists
    if (mockUsers.find(u => u.email === userData.email)) {
      throw new Error('Email already exists');
    }
    
    const newUser = {
      ...userData,
      id: String(mockUsers.length + 1),
      createdAt: new Date(),
      roles: ['USER']
    };
    
    // Remove password from the returned user object
    const { password, ...userWithoutPassword } = newUser;
    
    mockUsers.push(newUser);
    
    return {
      token: 'mock_jwt_token_register',
      user: userWithoutPassword
    };
  },

  getCurrentUser: async () => {
    await delay();
    return mockUsers[0];
  }
};

// Habits API
export const habitsApi = {
  getHabits: async (userId) => {
    await delay();
    return mockHabits.filter(habit => habit.userId === userId);
  },

  getHabit: async (id) => {
    await delay();
    const habit = mockHabits.find(h => h.id === id);
    if (!habit) throw new Error('Habit not found');
    return habit;
  },

  createHabit: async (habitData) => {
    await delay();
    const newHabit = {
      ...habitData,
      id: String(mockHabits.length + 1),
      createdAt: new Date(),
      logs: []
    };
    mockHabits.push(newHabit);
    return newHabit;
  },

  updateHabit: async (id, updates) => {
    await delay();
    const index = mockHabits.findIndex(h => h.id === id);
    if (index === -1) throw new Error('Habit not found');
    mockHabits[index] = { ...mockHabits[index], ...updates };
    return mockHabits[index];
  },

  deleteHabit: async (id) => {
    await delay();
    const index = mockHabits.findIndex(h => h.id === id);
    if (index === -1) throw new Error('Habit not found');
    mockHabits.splice(index, 1);
    return { success: true };
  }
};

// Habit Logs API
export const habitLogsApi = {
  getLogs: async (userId) => {
    await delay();
    return mockHabitLogs.filter(log => log.userId === userId);
  },

  logCompletion: async (habitId, logData) => {
    await delay();
    const existingLogIndex = mockHabitLogs.findIndex(
      log => log.habitId === habitId && log.logDate === logData.logDate
    );

    if (existingLogIndex !== -1) {
      mockHabitLogs[existingLogIndex] = { 
        ...mockHabitLogs[existingLogIndex], 
        ...logData 
      };
      return mockHabitLogs[existingLogIndex];
    }

    const newLog = {
      ...logData,
      id: `log_${habitId}_${logData.logDate}`,
      habitId,
      userId: '1',
      createdAt: new Date()
    };
    mockHabitLogs.push(newLog);
    return newLog;
  },

  getLogsByDateRange: async (userId, startDate, endDate) => {
    await delay();
    return mockHabitLogs.filter(log => 
      log.userId === userId && 
      log.logDate >= startDate && 
      log.logDate <= endDate
    );
  }
};

// Analytics API
export const analyticsApi = {
  getAnalytics: async (userId) => {
    await delay();
    return mockAnalytics;
  },

  generateAnalytics: async (userId) => {
    await delay();
    return mockAnalytics;
  }
};

// AI API
export const aiApi = {
  getInsights: async (userId) => {
    await delay();
    return mockAIInsights;
  },

  getRecommendations: async (userId) => {
    await delay();
    return mockRecommendations;
  }
};