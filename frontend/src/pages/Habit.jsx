// src/pages/Habits.jsx
import React, { useState, useEffect } from 'react';
import { Plus, Search, Filter, Calendar, Target, TrendingUp } from 'lucide-react';
import { habitsApi, habitLogsApi } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import HabitCard from '../components/habits/HabitCard';
import HabitForm from '../components/habits/HabitForm';

const Habits = () => {
  const { user } = useAuth();
  const [habits, setHabits] = useState([]);
  const [filteredHabits, setFilteredHabits] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingHabit, setEditingHabit] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [todayLogs, setTodayLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'

  useEffect(() => {
    loadHabits();
  }, []);

  useEffect(() => {
    filterHabits();
  }, [habits, searchTerm, selectedCategory, statusFilter]);

  const loadHabits = async () => {
    try {
      setLoading(true);
      const habitsData = await habitsApi.getHabits(user.id);
      const today = new Date().toISOString().split('T')[0];
      const logsData = await habitLogsApi.getLogsByDateRange(user.id, today, today);
      
      setHabits(habitsData);
      setTodayLogs(logsData);
    } catch (error) {
      console.error('Error loading habits:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterHabits = () => {
    let filtered = habits;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(habit =>
        habit.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        habit.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Category filter
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(habit => habit.category === selectedCategory);
    }

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(habit => {
        const todayLog = todayLogs.find(log => log.habitId === habit.id);
        if (statusFilter === 'completed') return todayLog?.completed;
        if (statusFilter === 'pending') return !todayLog?.completed;
        return true;
      });
    }

    setFilteredHabits(filtered);
  };

  const handleCreateHabit = async (habitData) => {
    try {
      await habitsApi.createHabit({
        ...habitData,
        userId: user.id
      });
      setShowForm(false);
      await loadHabits();
    } catch (error) {
      console.error('Error creating habit:', error);
    }
  };

  const handleUpdateHabit = async (id, updates) => {
    try {
      await habitsApi.updateHabit(id, updates);
      setEditingHabit(null);
      setShowForm(false);
      await loadHabits();
    } catch (error) {
      console.error('Error updating habit:', error);
    }
  };

  const handleDeleteHabit = async (id) => {
    if (window.confirm('Are you sure you want to delete this habit? This action cannot be undone.')) {
      try {
        await habitsApi.deleteHabit(id);
        await loadHabits();
      } catch (error) {
        console.error('Error deleting habit:', error);
      }
    }
  };

  const handleToggleCompletion = async (habitId, completed) => {
    try {
      const today = new Date().toISOString().split('T')[0];
      await habitLogsApi.logCompletion(habitId, {
        logDate: today,
        completed,
        rating: completed ? 5 : null,
        notes: completed ? 'Completed' : 'Skipped',
        duration: completed ? 10 : null
      });
      await loadHabits();
    } catch (error) {
      console.error('Error updating habit completion:', error);
    }
  };

  const getCompletionStats = () => {
    const totalHabits = habits.length;
    const completedToday = todayLogs.filter(log => log.completed).length;
    const completionRate = totalHabits > 0 ? (completedToday / totalHabits) * 100 : 0;

    return { totalHabits, completedToday, completionRate };
  };

  const categories = ['all', ...new Set(habits.map(habit => habit.category))];
  const { totalHabits, completedToday, completionRate } = getCompletionStats();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-8">
        <div className="mb-6 lg:mb-0">
          <h1 className="text-3xl font-bold text-gray-900">My Habits</h1>
          <p className="text-gray-600 mt-2">Manage and track your daily habits</p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto">
          <button
            onClick={() => setShowForm(true)}
            className="inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            <Plus className="h-4 w-4 mr-2" />
            New Habit
          </button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-blue-50 text-blue-600">
              <Target className="h-6 w-6" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Habits</p>
              <p className="text-2xl font-bold text-gray-900">{totalHabits}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-green-50 text-green-600">
              <Calendar className="h-6 w-6" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Completed Today</p>
              <p className="text-2xl font-bold text-gray-900">{completedToday}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-purple-50 text-purple-600">
              <TrendingUp className="h-6 w-6" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Today's Progress</p>
              <p className="text-2xl font-bold text-gray-900">{completionRate.toFixed(2)}%</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="bg-white rounded-lg shadow-sm border p-6 mb-6">
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Search */}
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <input
                type="text"
                placeholder="Search habits by name or description..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>

          {/* Category Filter */}
          <div className="w-full lg:w-48">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="all">All Categories</option>
              {categories.filter(cat => cat !== 'all').map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div className="w-full lg:w-48">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="all">All Status</option>
              <option value="completed">Completed Today</option>
              <option value="pending">Pending Today</option>
            </select>
          </div>

          {/* View Toggle */}
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-md ${
                viewMode === 'grid' 
                  ? 'bg-blue-100 text-blue-600' 
                  : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              <div className="w-4 h-4 grid grid-cols-2 gap-0.5">
                <div className="bg-current rounded-sm"></div>
                <div className="bg-current rounded-sm"></div>
                <div className="bg-current rounded-sm"></div>
                <div className="bg-current rounded-sm"></div>
              </div>
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-md ${
                viewMode === 'list' 
                  ? 'bg-blue-100 text-blue-600' 
                  : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              <div className="w-4 h-4 flex flex-col justify-between">
                <div className="bg-current h-0.5 rounded-full"></div>
                <div className="bg-current h-0.5 rounded-full"></div>
                <div className="bg-current h-0.5 rounded-full"></div>
              </div>
            </button>
          </div>
        </div>

        {/* Active Filters */}
        {(searchTerm || selectedCategory !== 'all' || statusFilter !== 'all') && (
          <div className="flex flex-wrap gap-2 mt-4">
            {searchTerm && (
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                Search: "{searchTerm}"
                <button
                  onClick={() => setSearchTerm('')}
                  className="ml-1 hover:text-blue-600"
                >
                  ×
                </button>
              </span>
            )}
            {selectedCategory !== 'all' && (
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                Category: {selectedCategory}
                <button
                  onClick={() => setSelectedCategory('all')}
                  className="ml-1 hover:text-green-600"
                >
                  ×
                </button>
              </span>
            )}
            {statusFilter !== 'all' && (
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                Status: {statusFilter}
                <button
                  onClick={() => setStatusFilter('all')}
                  className="ml-1 hover:text-purple-600"
                >
                  ×
                </button>
              </span>
            )}
            <button
              onClick={() => {
                setSearchTerm('');
                setSelectedCategory('all');
                setStatusFilter('all');
              }}
              className="text-sm text-gray-600 hover:text-gray-800"
            >
              Clear all
            </button>
          </div>
        )}
      </div>

      {/* Habits Grid/List */}
      <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6' : 'space-y-4'}>
        {filteredHabits.map(habit => {
          const todayLog = todayLogs.find(log => 
            log.habitId === habit.id && log.completed
          );
          
          return (
            <HabitCard
              key={habit.id}
              habit={habit}
              completed={!!todayLog}
              onToggleCompletion={(completed) => 
                handleToggleCompletion(habit.id, completed)
              }
              onEdit={setEditingHabit}
              onDelete={handleDeleteHabit}
              showActions={true}
              viewMode={viewMode}
            />
          );
        })}
      </div>

      {/* Empty State */}
      {filteredHabits.length === 0 && (
        <div className="text-center py-12 border-2 border-dashed border-gray-300 rounded-lg">
          {habits.length === 0 ? (
            <>
              <Target className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-4 text-lg font-medium text-gray-900">No habits yet</h3>
              <p className="mt-2 text-gray-600">
                Get started by creating your first habit to build better routines.
              </p>
              <button
                onClick={() => setShowForm(true)}
                className="mt-4 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                <Plus className="h-4 w-4 mr-2" />
                Create Your First Habit
              </button>
            </>
          ) : (
            <>
              <Filter className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-4 text-lg font-medium text-gray-900">No habits found</h3>
              <p className="mt-2 text-gray-600">
                No habits match your current filters. Try adjusting your search criteria.
              </p>
              <button
                onClick={() => {
                  setSearchTerm('');
                  setSelectedCategory('all');
                  setStatusFilter('all');
                }}
                className="mt-4 inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Clear Filters
              </button>
            </>
          )}
        </div>
      )}

      {/* Habit Form Modal */}
      {(showForm || editingHabit) && (
        <HabitForm
          habit={editingHabit}
          onSubmit={editingHabit ? 
            (data) => handleUpdateHabit(editingHabit.id, data) : 
            handleCreateHabit
          }
          onClose={() => {
            setShowForm(false);
            setEditingHabit(null);
          }}
        />
      )}
    </div>
  );
};

export default Habits;