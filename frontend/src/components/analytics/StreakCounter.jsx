// src/components/analytics/StreakCounter.jsx
import React from 'react';
import { Award, Flame } from 'lucide-react';

const StreakCounter = ({ currentStreak, longestStreak }) => {
  return (
    <div className="bg-white rounded-lg shadow-sm border p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
        <Flame className="h-5 w-5 text-orange-500 mr-2" />
        Current Streak
      </h3>
      
      <div className="text-center">
        <div className="text-3xl font-bold text-gray-900 mb-2">
          {currentStreak} days
        </div>
        <p className="text-sm text-gray-600 mb-4">
          Keep going! You're building amazing habits.
        </p>
        
        <div className="flex items-center justify-center space-x-4 text-sm">
          <div className="flex items-center space-x-1">
            <Award className="h-4 w-4 text-yellow-500" />
            <span className="text-gray-600">Longest: {longestStreak} days</span>
          </div>
        </div>
      </div>

      {/* Progress visualization */}
      <div className="mt-4">
        <div className="flex space-x-1">
          {[...Array(7)].map((_, index) => (
            <div
              key={index}
              className={`h-2 flex-1 rounded-full ${
                index < Math.min(currentStreak, 7)
                  ? 'bg-orange-500'
                  : 'bg-gray-200'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default StreakCounter;