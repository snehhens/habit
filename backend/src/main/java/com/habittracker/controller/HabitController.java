package com.habittracker.controller;

import com.habittracker.model.Habit;
import com.habittracker.model.User;
import com.habittracker.service.HabitService;
import com.habittracker.service.UserService;
import com.habittracker.util.JwtUtil;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/habits")
@CrossOrigin(origins = "*")
public class HabitController {
    
    @Autowired
    private HabitService habitService;
    
    @Autowired
    private UserService userService;
    
    @Autowired
    private JwtUtil jwtUtil;
    
    @GetMapping
    public ResponseEntity<?> getHabits(HttpServletRequest request) {
        try {
            Long userId = getUserIdFromRequest(request);
            List<Habit> habits = habitService.getHabitsByUserId(userId);
            return ResponseEntity.ok(habits);
        } catch (Exception e) {
            return ResponseEntity.status(401).body(Map.of("error", "Unauthorized"));
        }
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<?> getHabit(@PathVariable Long id, HttpServletRequest request) {
        try {
            Long userId = getUserIdFromRequest(request);
            Habit habit = habitService.getHabitById(id);
            
            // Verify the habit belongs to the user
            if (!habit.getUser().getId().equals(userId)) {
                return ResponseEntity.status(403).body(Map.of("error", "Forbidden"));
            }
            
            return ResponseEntity.ok(habit);
        } catch (RuntimeException e) {
            return ResponseEntity.status(404).body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(401).body(Map.of("error", "Unauthorized"));
        }
    }
    
    @PostMapping
    public ResponseEntity<?> createHabit(@RequestBody Map<String, Object> habitData, HttpServletRequest request) {
        try {
            Long userId = getUserIdFromRequest(request);
            Habit habit = habitService.createHabit(userId, habitData);
            return ResponseEntity.ok(habit);
        } catch (Exception e) {
            return ResponseEntity.status(401).body(Map.of("error", "Unauthorized"));
        }
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<?> updateHabit(@PathVariable Long id, 
                                         @RequestBody Map<String, Object> updates, 
                                         HttpServletRequest request) {
        try {
            Long userId = getUserIdFromRequest(request);
            Habit habit = habitService.getHabitById(id);
            
            // Verify the habit belongs to the user
            if (!habit.getUser().getId().equals(userId)) {
                return ResponseEntity.status(403).body(Map.of("error", "Forbidden"));
            }
            
            Habit updatedHabit = habitService.updateHabit(id, updates);
            return ResponseEntity.ok(updatedHabit);
        } catch (RuntimeException e) {
            return ResponseEntity.status(404).body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(401).body(Map.of("error", "Unauthorized"));
        }
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteHabit(@PathVariable Long id, HttpServletRequest request) {
        try {
            Long userId = getUserIdFromRequest(request);
            Habit habit = habitService.getHabitById(id);
            
            // Verify the habit belongs to the user
            if (!habit.getUser().getId().equals(userId)) {
                return ResponseEntity.status(403).body(Map.of("error", "Forbidden"));
            }
            
            habitService.deleteHabit(id);
            return ResponseEntity.ok(Map.of("success", true));
        } catch (RuntimeException e) {
            return ResponseEntity.status(404).body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(401).body(Map.of("error", "Unauthorized"));
        }
    }
    
    private Long getUserIdFromRequest(HttpServletRequest request) {
        String token = extractToken(request);
        if (token == null) {
            throw new RuntimeException("No token found");
        }
        String username = jwtUtil.extractUsername(token);
        User user = userService.findByUsername(username);
        return user.getId();
    }
    
    private String extractToken(HttpServletRequest request) {
        String bearerToken = request.getHeader("Authorization");
        if (bearerToken != null && bearerToken.startsWith("Bearer ")) {
            return bearerToken.substring(7);
        }
        return null;
    }
}

