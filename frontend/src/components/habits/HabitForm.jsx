// src/components/habits/HabitForm.jsx
import React, { useState, useEffect } from 'react';
import { X, Save, Calendar, Target, Palette, Tag } from 'lucide-react';

const HabitForm = ({ habit, onSubmit, onClose }) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: 'Wellness',
    targetFrequency: 7,
    scheduledDays: [1, 2, 3, 4, 5, 6, 7], // Default: all days
    color: '#3B82F6', // Default blue
    icon: '✅',
    isActive: true
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Available options
  const categories = ['Wellness', 'Fitness', 'Learning', 'Productivity', 'Personal', 'Health', 'Social', 'Financial'];
  
  const icons = [
    '🧘', '💪', '📚', '🎯', '🚰', '😴', '🍎', '📝', 
    '🎨', '🎵', '🏃', '🚶', '🧠', '💡', '⭐', '🌟',
    '💤', '🥗', '💧', '🏋️', '🧩', '📖', '✍️', '🎼'
  ];

  const colors = [
    '#3B82F6', '#EF4444', '#10B981', '#F59E0B', '#8B5CF6',
    '#EC4899', '#06B6D4', '#84CC16', '#F97316', '#6366F1'
  ];

  const daysOfWeek = [
    { day: 1, label: 'Mon', full: 'Monday' },
    { day: 2, label: 'Tue', full: 'Tuesday' },
    { day: 3, label: 'Wed', full: 'Wednesday' },
    { day: 4, label: 'Thu', full: 'Thursday' },
    { day: 5, label: 'Fri', full: 'Friday' },
    { day: 6, label: 'Sat', full: 'Saturday' },
    { day: 7, label: 'Sun', full: 'Sunday' }
  ];

  useEffect(() => {
    if (habit) {
      setFormData({
        name: habit.name || '',
        description: habit.description || '',
        category: habit.category || 'Wellness',
        targetFrequency: habit.targetFrequency || 7,
        scheduledDays: habit.scheduledDays || [1, 2, 3, 4, 5, 6, 7],
        color: habit.color || '#3B82F6',
        icon: habit.icon || '✅',
        isActive: habit.isActive !== undefined ? habit.isActive : true
      });
    }
  }, [habit]);

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Habit name is required';
    } else if (formData.name.length < 2) {
      newErrors.name = 'Habit name must be at least 2 characters';
    } else if (formData.name.length > 50) {
      newErrors.name = 'Habit name must be less than 50 characters';
    }

    if (formData.description.length > 200) {
      newErrors.description = 'Description must be less than 200 characters';
    }

    if (formData.targetFrequency < 1 || formData.targetFrequency > 7) {
      newErrors.targetFrequency = 'Target frequency must be between 1 and 7';
    }

    if (formData.scheduledDays.length === 0) {
      newErrors.scheduledDays = 'Select at least one scheduled day';
    }

    if (formData.scheduledDays.length < formData.targetFrequency) {
      newErrors.scheduledDays = `You've scheduled ${formData.scheduledDays.length} days but target ${formData.targetFrequency} times per week`;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit(formData);
      onClose();
    } catch (error) {
      console.error('Error submitting habit:', error);
      setErrors({ submit: 'Failed to save habit. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDayToggle = (day) => {
    setFormData(prev => {
      const newScheduledDays = prev.scheduledDays.includes(day)
        ? prev.scheduledDays.filter(d => d !== day)
        : [...prev.scheduledDays, day].sort();
      
      return { ...prev, scheduledDays: newScheduledDays };
    });
  };

  const handleSelectAllDays = () => {
    setFormData(prev => ({
      ...prev,
      scheduledDays: [1, 2, 3, 4, 5, 6, 7]
    }));
  };

  const handleClearDays = () => {
    setFormData(prev => ({
      ...prev,
      scheduledDays: []
    }));
  };

  const getFrequencyText = (frequency) => {
    if (frequency === 7) return 'Every day';
    if (frequency === 1) return 'Once a week';
    return `${frequency} times per week`;
  };

  const getSelectedDaysText = () => {
    if (formData.scheduledDays.length === 7) return 'Every day';
    if (formData.scheduledDays.length === 0) return 'No days selected';
    
    const dayLabels = daysOfWeek
      .filter(day => formData.scheduledDays.includes(day.day))
      .map(day => day.label);
    
    return dayLabels.join(', ');
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              {habit ? 'Edit Habit' : 'Create New Habit'}
            </h2>
            <p className="text-gray-600 mt-1">
              {habit ? 'Update your habit details' : 'Define your new habit and tracking preferences'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            disabled={isSubmitting}
          >
            <X className="h-5 w-5 text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {errors.submit && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
              {errors.submit}
            </div>
          )}

          {/* Basic Information Section */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <Tag className="h-5 w-5 mr-2 text-blue-600" />
              Basic Information
            </h3>

            {/* Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Habit Name *
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors.name ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="e.g., Morning Meditation, Daily Exercise..."
                maxLength={50}
              />
              <div className="flex justify-between mt-1">
                {errors.name ? (
                  <span className="text-sm text-red-600">{errors.name}</span>
                ) : (
                  <span className="text-sm text-gray-500">Give your habit a clear, descriptive name</span>
                )}
                <span className="text-sm text-gray-500">
                  {formData.name.length}/50
                </span>
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                rows={3}
                className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors.description ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="Describe what this habit involves, why it's important, or any specific details..."
                maxLength={200}
              />
              <div className="flex justify-between mt-1">
                {errors.description ? (
                  <span className="text-sm text-red-600">{errors.description}</span>
                ) : (
                  <span className="text-sm text-gray-500">Optional description for your habit</span>
                )}
                <span className="text-sm text-gray-500">
                  {formData.description.length}/200
                </span>
              </div>
            </div>

            {/* Category */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Category *
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {categories.map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Appearance Section */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <Palette className="h-5 w-5 mr-2 text-purple-600" />
              Appearance
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Icon Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Icon
                </label>
                <div className="grid grid-cols-6 gap-2 max-h-32 overflow-y-auto p-1">
                  {icons.map(icon => (
                    <button
                      key={icon}
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, icon }))}
                      className={`p-2 text-xl rounded-lg border-2 transition-all ${
                        formData.icon === icon 
                          ? 'border-blue-500 bg-blue-50 scale-110' 
                          : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      {icon}
                    </button>
                  ))}
                </div>
                <p className="text-sm text-gray-500 mt-2">
                  Selected: {formData.icon}
                </p>
              </div>

              {/* Color Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Color
                </label>
                <div className="grid grid-cols-5 gap-3">
                  {colors.map(color => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, color }))}
                      className={`w-10 h-10 rounded-full border-2 transition-transform ${
                        formData.color === color 
                          ? 'border-gray-800 scale-110' 
                          : 'border-gray-300 hover:scale-105'
                      }`}
                      style={{ backgroundColor: color }}
                      title={color}
                    />
                  ))}
                </div>
                <p className="text-sm text-gray-500 mt-2">
                  Selected: <span style={{ color: formData.color }}>{formData.color}</span>
                </p>
              </div>
            </div>
          </div>

          {/* Schedule Section */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <Calendar className="h-5 w-5 mr-2 text-green-600" />
              Schedule & Frequency
            </h3>

            {/* Target Frequency */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-4">
                <Target className="h-4 w-4 inline mr-2" />
                Target Frequency: <span className="text-blue-600 font-semibold">{getFrequencyText(formData.targetFrequency)}</span>
              </label>
              <div className="space-y-3">
                <input
                  type="range"
                  min="1"
                  max="7"
                  value={formData.targetFrequency}
                  onChange={(e) => setFormData(prev => ({ ...prev, targetFrequency: parseInt(e.target.value) }))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
                />
                <div className="flex justify-between text-xs text-gray-500">
                  <span>1x/week</span>
                  <span>2x</span>
                  <span>3x</span>
                  <span>4x</span>
                  <span>5x</span>
                  <span>6x</span>
                  <span>Daily</span>
                </div>
              </div>
              {errors.targetFrequency && (
                <p className="text-sm text-red-600 mt-1">{errors.targetFrequency}</p>
              )}
            </div>

            {/* Scheduled Days */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <label className="block text-sm font-medium text-gray-700">
                  Scheduled Days *
                </label>
                <div className="flex space-x-2">
                  <button
                    type="button"
                    onClick={handleSelectAllDays}
                    className="text-xs text-blue-600 hover:text-blue-700 font-medium"
                  >
                    Select All
                  </button>
                  <button
                    type="button"
                    onClick={handleClearDays}
                    className="text-xs text-gray-600 hover:text-gray-700 font-medium"
                  >
                    Clear
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-7 gap-2">
                {daysOfWeek.map(({ day, label, full }) => (
                  <button
                    key={day}
                    type="button"
                    onClick={() => handleDayToggle(day)}
                    className={`py-3 text-sm font-medium rounded-lg border transition-all ${
                      formData.scheduledDays.includes(day)
                        ? 'bg-blue-500 text-white border-blue-500 shadow-sm'
                        : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                    }`}
                    title={full}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="flex justify-between mt-2">
                {errors.scheduledDays ? (
                  <span className="text-sm text-red-600">{errors.scheduledDays}</span>
                ) : (
                  <span className="text-sm text-gray-500">
                    Selected: {getSelectedDaysText()}
                  </span>
                )}
                <span className="text-sm text-gray-500">
                  {formData.scheduledDays.length}/7 days
                </span>
              </div>
            </div>
          </div>

          {/* Status Section */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900">Status</h3>
            <div className="flex items-center">
              <input
                type="checkbox"
                id="isActive"
                checked={formData.isActive}
                onChange={(e) => setFormData(prev => ({ ...prev, isActive: e.target.checked }))}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label htmlFor="isActive" className="ml-2 text-sm text-gray-700">
                Active (include in tracking and analytics)
              </label>
            </div>
          </div>

          {/* Preview Section */}
          <div className="bg-gray-50 rounded-lg p-4 border">
            <h4 className="font-medium text-gray-900 mb-3">Preview</h4>
            <div 
              className="bg-white rounded-lg p-4 border shadow-sm"
              style={{ borderLeftColor: formData.color, borderLeftWidth: '4px' }}
            >
              <div className="flex items-center space-x-3">
                <span className="text-2xl">{formData.icon}</span>
                <div>
                  <h5 className="font-semibold text-gray-900">{formData.name || 'Your Habit Name'}</h5>
                  <p className="text-sm text-gray-600">
                    {formData.description || 'Habit description will appear here'}
                  </p>
                  <div className="flex flex-wrap gap-1 mt-2">
                    <span 
                      className="px-2 py-1 rounded-full text-xs font-medium"
                      style={{ backgroundColor: `${formData.color}20`, color: formData.color }}
                    >
                      {formData.category}
                    </span>
                    <span className="px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
                      {getFrequencyText(formData.targetFrequency)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex space-x-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="flex-1 px-6 py-3 border border-gray-300 text-sm font-medium rounded-lg text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 px-6 py-3 border border-transparent text-sm font-medium rounded-lg text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 transition-colors flex items-center justify-center"
            >
              {isSubmitting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  {habit ? 'Update Habit' : 'Create Habit'}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default HabitForm;