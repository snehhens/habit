package com.habittracker.controller;

import com.habittracker.model.HabitLog;
import com.habittracker.model.User;
import com.habittracker.service.HabitLogService;
import com.habittracker.service.UserService;
import com.habittracker.util.JwtUtil;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/habit-logs")
@CrossOrigin(origins = "*")
public class HabitLogController {
    
    @Autowired
    private HabitLogService habitLogService;
    
    @Autowired
    private UserService userService;
    
    @Autowired
    private JwtUtil jwtUtil;
    
    @GetMapping
    public ResponseEntity<?> getLogs(HttpServletRequest request) {
        try {
            Long userId = getUserIdFromRequest(request);
            List<HabitLog> logs = habitLogService.getLogsByUserId(userId);
            return ResponseEntity.ok(logs);
        } catch (Exception e) {
            return ResponseEntity.status(401).body(Map.of("error", "Unauthorized"));
        }
    }
    
    @GetMapping("/range")
    public ResponseEntity<?> getLogsByDateRange(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            HttpServletRequest request) {
        try {
            Long userId = getUserIdFromRequest(request);
            List<HabitLog> logs = habitLogService.getLogsByDateRange(userId, startDate, endDate);
            return ResponseEntity.ok(logs);
        } catch (Exception e) {
            return ResponseEntity.status(401).body(Map.of("error", "Unauthorized"));
        }
    }
    
    @PostMapping("/{habitId}")
    public ResponseEntity<?> logCompletion(@PathVariable Long habitId,
                                           @RequestBody Map<String, Object> logData,
                                           HttpServletRequest request) {
        try {
            Long userId = getUserIdFromRequest(request);
            HabitLog log = habitLogService.logCompletion(habitId, userId, logData);
            return ResponseEntity.ok(log);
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

