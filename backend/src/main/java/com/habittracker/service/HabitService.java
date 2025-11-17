package com.habittracker.service;

import com.habittracker.model.Habit;
import com.habittracker.model.User;
import com.habittracker.repository.HabitRepository;
import com.habittracker.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Service
@Transactional
public class HabitService {
    
    @Autowired
    private HabitRepository habitRepository;
    
    @Autowired
    private UserRepository userRepository;
    
    public List<Habit> getHabitsByUserId(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return habitRepository.findByUser(user);
    }
    
    public Habit getHabitById(Long id) {
        return habitRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Habit not found with id: " + id));
    }
    
    public Habit createHabit(Long userId, Map<String, Object> habitData) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        Habit habit = new Habit();
        habit.setUser(user);
        habit.setName((String) habitData.get("name"));
        habit.setDescription((String) habitData.get("description"));
        habit.setCategory((String) habitData.get("category"));
        
        if (habitData.get("targetFrequency") != null) {
            habit.setTargetFrequency(((Number) habitData.get("targetFrequency")).intValue());
        }
        
        if (habitData.get("scheduledDays") != null) {
            @SuppressWarnings("unchecked")
            List<Integer> scheduledDays = (List<Integer>) habitData.get("scheduledDays");
            habit.setScheduledDays(scheduledDays);
        }
        
        habit.setColor((String) habitData.get("color"));
        habit.setIcon((String) habitData.get("icon"));
        
        if (habitData.get("isActive") != null) {
            habit.setIsActive((Boolean) habitData.get("isActive"));
        }
        
        return habitRepository.save(habit);
    }
    
    public Habit updateHabit(Long id, Map<String, Object> updates) {
        Habit habit = getHabitById(id);
        
        if (updates.containsKey("name")) {
            habit.setName((String) updates.get("name"));
        }
        if (updates.containsKey("description")) {
            habit.setDescription((String) updates.get("description"));
        }
        if (updates.containsKey("category")) {
            habit.setCategory((String) updates.get("category"));
        }
        if (updates.containsKey("targetFrequency")) {
            habit.setTargetFrequency(((Number) updates.get("targetFrequency")).intValue());
        }
        if (updates.containsKey("scheduledDays")) {
            @SuppressWarnings("unchecked")
            List<Integer> scheduledDays = (List<Integer>) updates.get("scheduledDays");
            habit.setScheduledDays(scheduledDays);
        }
        if (updates.containsKey("color")) {
            habit.setColor((String) updates.get("color"));
        }
        if (updates.containsKey("icon")) {
            habit.setIcon((String) updates.get("icon"));
        }
        if (updates.containsKey("isActive")) {
            habit.setIsActive((Boolean) updates.get("isActive"));
        }
        
        return habitRepository.save(habit);
    }
    
    public void deleteHabit(Long id) {
        Habit habit = getHabitById(id);
        habitRepository.delete(habit);
    }
}

