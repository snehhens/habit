// src/components/habits/HabitCard.jsx
import React, { useState } from 'react';
import { Check, X, MoreVertical, Edit, Trash2, Calendar, Target } from 'lucide-react';

const HabitCard = ({ 
  habit, 
  completed, 
  onToggleCompletion, 
  showActions = false,
  onEdit,
  onDelete,
  viewMode = 'grid' // 'grid' or 'list'
}) => {
  const [showMenu, setShowMenu] = useState(false);

  const getCategoryColor = (category) => {
    const colors = {
      'Wellness': 'bg-green-100 text-green-800',
      'Fitness': 'bg-blue-100 text-blue-800',
      'Learning': 'bg-orange-100 text-orange-800',
      'Productivity': 'bg-purple-100 text-purple-800',
      'Personal': 'bg-pink-100 text-pink-800'
    };
    return colors[category] || 'bg-gray-100 text-gray-800';
  };

  const getFrequencyText = (frequency) => {
    if (frequency === 7) return 'Daily';
    if (frequency === 1) return 'Once a week';
    return `${frequency} times/week`;
  };

  // Grid View (Compact)
  if (viewMode === 'grid') {
    return (
      <div className={`bg-white rounded-lg shadow-sm border p-4 transition-all hover:shadow-md ${
        completed ? 'border-green-200 bg-green-50' : 'border-gray-200'
      }`}>
        <div className="flex items-start justify-between">
          <div className="flex items-start space-x-3 flex-1">
            <button
              onClick={() => onToggleCompletion(!completed)}
              className={`mt-1 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors flex-shrink-0 ${
                completed
                  ? 'bg-green-500 border-green-500 text-white'
                  : 'border-gray-300 hover:border-green-500'
              }`}
            >
              {completed && <Check className="w-3 h-3" />}
            </button>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center space-x-2 mb-1">
                <span className="text-xl">{habit.icon}</span>
                <h3 className={`font-semibold truncate ${
                  completed ? 'text-green-700' : 'text-gray-900'
                }`}>
                  {habit.name}
                </h3>
              </div>
              <p className="text-sm text-gray-600 line-clamp-2 mb-2">{habit.description}</p>
              
              <div className="flex flex-wrap gap-2">
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor(habit.category)}`}>
                  {habit.category}
                </span>
                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
                  <Target className="w-3 h-3 mr-1" />
                  {getFrequencyText(habit.targetFrequency)}
                </span>
              </div>
            </div>
          </div>

          {showActions && (
            <div className="relative flex-shrink-0">
              <button
                onClick={() => setShowMenu(!showMenu)}
                className="p-1 hover:bg-gray-100 rounded transition-colors"
              >
                <MoreVertical className="w-4 h-4 text-gray-500" />
              </button>
              
              {showMenu && (
                <div className="absolute right-0 top-8 bg-white rounded-md shadow-lg border py-1 z-10 min-w-[120px]">
                  <button
                    onClick={() => {
                      onEdit(habit);
                      setShowMenu(false);
                    }}
                    className="flex items-center space-x-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left"
                  >
                    <Edit className="w-4 h-4" />
                    <span>Edit</span>
                  </button>
                  <button
                    onClick={() => {
                      onDelete(habit.id);
                      setShowMenu(false);
                    }}
                    className="flex items-center space-x-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 w-full text-left"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Delete</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Progress and Status */}
        <div className="flex items-center justify-between mt-3 text-sm text-gray-600">
          <span className="flex items-center">
            <Calendar className="w-3 h-3 mr-1" />
            {habit.scheduledDays?.length === 7 ? 'Every day' : `${habit.scheduledDays?.length} days/week`}
          </span>
          <span className={`font-medium ${
            completed ? 'text-green-600' : 'text-gray-500'
          }`}>
            {completed ? 'Completed' : 'Pending'}
          </span>
        </div>
      </div>
    );
  }

  // List View (Detailed)
  return (
    <div className={`bg-white rounded-lg shadow-sm border p-4 transition-all hover:shadow-md ${
      completed ? 'border-green-200 bg-green-50' : 'border-gray-200'
    }`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4 flex-1">
          <button
            onClick={() => onToggleCompletion(!completed)}
            className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors flex-shrink-0 ${
              completed
                ? 'bg-green-500 border-green-500 text-white'
                : 'border-gray-300 hover:border-green-500'
            }`}
          >
            {completed && <Check className="w-3 h-3" />}
          </button>
          
          <div className="flex items-center space-x-3">
            <span className="text-2xl">{habit.icon}</span>
            <div>
              <h3 className={`font-semibold ${
                completed ? 'text-green-700' : 'text-gray-900'
              }`}>
                {habit.name}
              </h3>
              <p className="text-sm text-gray-600">{habit.description}</p>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          {/* Category and Frequency */}
          <div className="flex items-center space-x-2">
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${getCategoryColor(habit.category)}`}>
              {habit.category}
            </span>
            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-700">
              <Target className="w-3 h-3 mr-1" />
              {getFrequencyText(habit.targetFrequency)}
            </span>
          </div>

          {/* Status */}
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${
            completed 
              ? 'bg-green-100 text-green-800' 
              : 'bg-gray-100 text-gray-800'
          }`}>
            {completed ? 'Completed' : 'Pending'}
          </span>

          {showActions && (
            <div className="relative">
              <button
                onClick={() => setShowMenu(!showMenu)}
                className="p-2 hover:bg-gray-100 rounded transition-colors"
              >
                <MoreVertical className="w-4 h-4 text-gray-500" />
              </button>
              
              {showMenu && (
                <div className="absolute right-0 top-10 bg-white rounded-md shadow-lg border py-1 z-10 min-w-[120px]">
                  <button
                    onClick={() => {
                      onEdit(habit);
                      setShowMenu(false);
                    }}
                    className="flex items-center space-x-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left"
                  >
                    <Edit className="w-4 h-4" />
                    <span>Edit</span>
                  </button>
                  <button
                    onClick={() => {
                      onDelete(habit.id);
                      setShowMenu(false);
                    }}
                    className="flex items-center space-x-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 w-full text-left"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Delete</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Additional Info */}
      <div className="flex items-center justify-between mt-3 text-sm text-gray-600">
        <div className="flex items-center space-x-4">
          <span className="flex items-center">
            <Calendar className="w-4 h-4 mr-1" />
            Scheduled: {habit.scheduledDays?.length === 7 ? 'Every day' : `${habit.scheduledDays?.length} days/week`}
          </span>
          <span>Color: <span className="font-medium" style={{ color: habit.color }}>{habit.color}</span></span>
        </div>
        <span className="text-xs text-gray-500">
          Created: {new Date(habit.createdAt).toLocaleDateString()}
        </span>
      </div>
    </div>
  );
};

export default HabitCard;