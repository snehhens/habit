package com.habittracker.service;

import com.habittracker.model.Habit;
import com.habittracker.model.HabitLog;
import com.habittracker.model.User;
import com.habittracker.repository.HabitLogRepository;
import com.habittracker.repository.HabitRepository;
import com.habittracker.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
@Transactional
public class HabitLogService {
    
    @Autowired
    private HabitLogRepository habitLogRepository;
    
    @Autowired
    private HabitRepository habitRepository;
    
    @Autowired
    private UserRepository userRepository;
    
    public List<HabitLog> getLogsByUserId(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return habitLogRepository.findByUser(user);
    }
    
    public List<HabitLog> getLogsByDateRange(Long userId, LocalDate startDate, LocalDate endDate) {
        return habitLogRepository.findByUserIdAndDateRange(userId, startDate, endDate);
    }
    
    public HabitLog logCompletion(Long habitId, Long userId, Map<String, Object> logData) {
        Habit habit = habitRepository.findById(habitId)
                .orElseThrow(() -> new RuntimeException("Habit not found"));
        
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        String logDateStr = (String) logData.get("logDate");
        LocalDate logDate = logDateStr != null ? LocalDate.parse(logDateStr) : LocalDate.now();
        
        Optional<HabitLog> existingLog = habitLogRepository.findByHabitIdAndLogDate(habitId, logDate);
        
        HabitLog habitLog;
        if (existingLog.isPresent()) {
            habitLog = existingLog.get();
        } else {
            habitLog = new HabitLog();
            habitLog.setHabit(habit);
            habitLog.setUser(user);
            habitLog.setLogDate(logDate);
        }
        
        if (logData.get("completed") != null) {
            habitLog.setCompleted((Boolean) logData.get("completed"));
        }
        
        if (logData.get("rating") != null) {
            habitLog.setRating(((Number) logData.get("rating")).intValue());
        }
        
        if (logData.get("notes") != null) {
            habitLog.setNotes((String) logData.get("notes"));
        }
        
        if (logData.get("duration") != null) {
            habitLog.setDuration(((Number) logData.get("duration")).intValue());
        }
        
        return habitLogRepository.save(habitLog);
    }
}

