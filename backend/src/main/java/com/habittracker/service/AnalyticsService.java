package com.habittracker.service;

import com.habittracker.model.Analytics;
import com.habittracker.model.Habit;
import com.habittracker.model.HabitLog;
import com.habittracker.model.User;
import com.habittracker.repository.AnalyticsRepository;
import com.habittracker.repository.HabitLogRepository;
import com.habittracker.repository.HabitRepository;
import com.habittracker.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@Service
@Transactional
public class AnalyticsService {
    
    @Autowired
    private AnalyticsRepository analyticsRepository;
    
    @Autowired
    private HabitRepository habitRepository;
    
    @Autowired
    private HabitLogRepository habitLogRepository;
    
    @Autowired
    private UserRepository userRepository;
    
    @Transactional
    public Analytics getAnalytics(Long userId) {
        LocalDate today = LocalDate.now();
        
        // Check if there are any analytics for today
        List<Analytics> todayAnalytics = analyticsRepository.findAllByUserIdAndAnalyticsDate(userId, today);
        
        if (!todayAnalytics.isEmpty()) {
            // If analytics exist for today, update them (don't delete and recreate)
            // This avoids transaction conflicts when multiple requests come in simultaneously
            // generateAnalytics will update the existing record instead of deleting it
            return generateAnalytics(userId);
        }
        
        // If no analytics for today, check if there are any analytics at all
        List<Analytics> allAnalytics = analyticsRepository.findByUserIdOrderByGeneratedAtDesc(userId);
        if (!allAnalytics.isEmpty()) {
            // Regenerate for today (will create new one)
            return generateAnalytics(userId);
        }
        
        // No analytics exist, generate new ones
        return generateAnalytics(userId);
    }
    
    @Transactional
    public Analytics generateAnalytics(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        List<Habit> habits = habitRepository.findByUser(user);
        List<Habit> activeHabits = habits.stream()
                .filter(h -> h.getIsActive() != null && h.getIsActive())
                .collect(Collectors.toList());
        
        LocalDate today = LocalDate.now();
        LocalDate weekStart = today.minusDays(6);
        LocalDate monthStart = today.minusDays(29);
        
        List<HabitLog> todayLogs = habitLogRepository.findByUserIdAndDateRange(userId, today, today);
        List<HabitLog> weekLogs = habitLogRepository.findByUserIdAndDateRange(userId, weekStart, today);
        List<HabitLog> monthLogs = habitLogRepository.findByUserIdAndDateRange(userId, monthStart, today);
        
        long completedToday = todayLogs.stream().filter(HabitLog::getCompleted).count();
        
        // Calculate completion rates
        double weeklyCompletionRate = calculateCompletionRate(activeHabits, weekLogs, 7);
        double monthlyCompletionRate = calculateCompletionRate(activeHabits, monthLogs, 30);
        
        // Calculate streaks
        int currentStreak = calculateCurrentStreak(userId, activeHabits);
        int longestStreak = calculateLongestStreak(userId, activeHabits);
        
        // Find best and worst performing habits
        String bestPerformingHabit = findBestPerformingHabit(activeHabits, monthLogs);
        String needsImprovementHabit = findNeedsImprovementHabit(activeHabits, monthLogs);
        
        // Calculate weekly trend
        Map<String, Integer> weeklyTrend = calculateWeeklyTrend(userId, activeHabits, weekLogs);
        
        // Calculate category performance
        Map<String, Double> categoryPerformance = calculateCategoryPerformance(habits, monthLogs);
        
        // Calculate time of day performance (mock data for now)
        Map<String, Integer> timeOfDayPerformance = new HashMap<>();
        timeOfDayPerformance.put("Morning", 75);
        timeOfDayPerformance.put("Afternoon", 45);
        timeOfDayPerformance.put("Evening", 60);
        timeOfDayPerformance.put("Night", 25);
        
        // Calculate habit streaks
        Map<String, Integer> habitStreaks = calculateHabitStreaks(userId, activeHabits);
        
        // Delete any existing analytics for today to avoid duplicates
        // Use synchronized block or better: find and update if exists, create if not
        List<Analytics> existingAnalytics = analyticsRepository.findAllByUserIdAndAnalyticsDate(userId, today);
        Analytics analytics;
        
        if (!existingAnalytics.isEmpty()) {
            // Update the first one (should only be one after our fix)
            analytics = existingAnalytics.get(0);
        } else {
            // Create new one
            analytics = new Analytics();
            analytics.setUser(user);
            analytics.setAnalyticsDate(today);
        }
        
        // Update all fields
        analytics.setTotalHabits(habits.size());
        analytics.setActiveHabits(activeHabits.size());
        analytics.setCompletedToday((int) completedToday);
        analytics.setWeeklyCompletionRate(weeklyCompletionRate);
        analytics.setMonthlyCompletionRate(monthlyCompletionRate);
        analytics.setCurrentStreak(currentStreak);
        analytics.setLongestStreak(longestStreak);
        analytics.setBestPerformingHabit(bestPerformingHabit);
        analytics.setNeedsImprovementHabit(needsImprovementHabit);
        analytics.setWeeklyTrend(weeklyTrend);
        analytics.setCategoryPerformance(categoryPerformance);
        analytics.setTimeOfDayPerformance(timeOfDayPerformance);
        analytics.setHabitStreaks(habitStreaks);
        
        return analyticsRepository.save(analytics);
    }
    
    private double calculateCompletionRate(List<Habit> habits, List<HabitLog> logs, int days) {
        if (habits.isEmpty()) return 0.0;
        
        long totalPossible = habits.size() * days;
        long completed = logs.stream().filter(HabitLog::getCompleted).count();
        
        return totalPossible > 0 ? (completed * 100.0 / totalPossible) : 0.0;
    }
    
    private int calculateCurrentStreak(Long userId, List<Habit> habits) {
        if (habits.isEmpty()) return 0;
        
        LocalDate today = LocalDate.now();
        int streak = 0;
        
        for (int i = 0; i < 100; i++) {
            LocalDate checkDate = today.minusDays(i);
            List<HabitLog> dayLogs = habitLogRepository.findByUserIdAndDateRange(userId, checkDate, checkDate);
            
            long completedCount = dayLogs.stream().filter(HabitLog::getCompleted).count();
            if (completedCount == habits.size()) {
                streak++;
            } else {
                break;
            }
        }
        
        return streak;
    }
    
    private int calculateLongestStreak(Long userId, List<Habit> habits) {
        if (habits.isEmpty()) return 0;
        
        LocalDate today = LocalDate.now();
        int longestStreak = 0;
        int currentStreak = 0;
        
        for (int i = 0; i < 365; i++) {
            LocalDate checkDate = today.minusDays(i);
            List<HabitLog> dayLogs = habitLogRepository.findByUserIdAndDateRange(userId, checkDate, checkDate);
            
            long completedCount = dayLogs.stream().filter(HabitLog::getCompleted).count();
            if (completedCount == habits.size()) {
                currentStreak++;
                longestStreak = Math.max(longestStreak, currentStreak);
            } else {
                currentStreak = 0;
            }
        }
        
        return longestStreak;
    }
    
    private String findBestPerformingHabit(List<Habit> habits, List<HabitLog> logs) {
        if (habits.isEmpty()) return "N/A";
        
        Map<Long, Long> habitCompletions = logs.stream()
                .filter(HabitLog::getCompleted)
                .collect(Collectors.groupingBy(
                        log -> log.getHabit().getId(),
                        Collectors.counting()
                ));
        
        return habits.stream()
                .max(Comparator.comparing(h -> habitCompletions.getOrDefault(h.getId(), 0L)))
                .map(Habit::getName)
                .orElse("N/A");
    }
    
    private String findNeedsImprovementHabit(List<Habit> habits, List<HabitLog> logs) {
        if (habits.isEmpty()) return "N/A";
        
        Map<Long, Long> habitCompletions = logs.stream()
                .filter(HabitLog::getCompleted)
                .collect(Collectors.groupingBy(
                        log -> log.getHabit().getId(),
                        Collectors.counting()
                ));
        
        return habits.stream()
                .min(Comparator.comparing(h -> habitCompletions.getOrDefault(h.getId(), 0L)))
                .map(Habit::getName)
                .orElse("N/A");
    }
    
    private Map<String, Integer> calculateWeeklyTrend(Long userId, List<Habit> habits, List<HabitLog> logs) {
        Map<String, Integer> trend = new HashMap<>();
        LocalDate today = LocalDate.now();
        
        for (int i = 6; i >= 0; i--) {
            LocalDate date = today.minusDays(i);
            String dateStr = date.toString();
            List<HabitLog> dayLogs = logs.stream()
                    .filter(log -> log.getLogDate().equals(date) && log.getCompleted())
                    .collect(Collectors.toList());
            trend.put(dateStr, dayLogs.size());
        }
        
        return trend;
    }
    
    private Map<String, Double> calculateCategoryPerformance(List<Habit> habits, List<HabitLog> logs) {
        Map<String, Double> performance = new HashMap<>();
        Map<String, List<Habit>> habitsByCategory = habits.stream()
                .collect(Collectors.groupingBy(Habit::getCategory));
        
        for (Map.Entry<String, List<Habit>> entry : habitsByCategory.entrySet()) {
            String category = entry.getKey();
            List<Habit> categoryHabits = entry.getValue();
            List<Long> habitIds = categoryHabits.stream()
                    .map(Habit::getId)
                    .collect(Collectors.toList());
            
            long completed = logs.stream()
                    .filter(log -> habitIds.contains(log.getHabit().getId()) && log.getCompleted())
                    .count();
            
            long totalPossible = categoryHabits.size() * 30; // 30 days
            double rate = totalPossible > 0 ? (completed * 100.0 / totalPossible) : 0.0;
            performance.put(category, rate);
        }
        
        return performance;
    }
    
    private Map<String, Integer> calculateHabitStreaks(Long userId, List<Habit> habits) {
        Map<String, Integer> streaks = new HashMap<>();
        LocalDate today = LocalDate.now();
        
        for (Habit habit : habits) {
            int streak = 0;
            for (int i = 0; i < 100; i++) {
                LocalDate checkDate = today.minusDays(i);
                List<HabitLog> dayLogs = habitLogRepository.findByUserIdAndDateRange(
                        userId, checkDate, checkDate);
                
                boolean completed = dayLogs.stream()
                        .anyMatch(log -> log.getHabit().getId().equals(habit.getId()) && log.getCompleted());
                
                if (completed) {
                    streak++;
                } else {
                    break;
                }
            }
            streaks.put(String.valueOf(habit.getId()), streak);
        }
        
        return streaks;
    }
}

