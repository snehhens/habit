package com.habittracker.controller;

import com.habittracker.model.Analytics;
import com.habittracker.model.User;
import com.habittracker.service.AnalyticsService;
import com.habittracker.service.UserService;
import com.habittracker.util.JwtUtil;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/analytics")
@CrossOrigin(origins = "*")
public class AnalyticsController {
    
    @Autowired
    private AnalyticsService analyticsService;
    
    @Autowired
    private UserService userService;
    
    @Autowired
    private JwtUtil jwtUtil;
    
    @GetMapping
    public ResponseEntity<?> getAnalytics(HttpServletRequest request) {
        try {
            Long userId = getUserIdFromRequest(request);
            Analytics analytics = analyticsService.getAnalytics(userId);
            return ResponseEntity.ok(analytics);
        } catch (RuntimeException e) {
            // Log the actual error for debugging
            System.err.println("Error in getAnalytics: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(401).body(Map.of("error", e.getMessage() != null ? e.getMessage() : "Unauthorized"));
        } catch (Exception e) {
            // Log unexpected errors
            System.err.println("Unexpected error in getAnalytics: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(401).body(Map.of("error", "Unauthorized"));
        }
    }
    
    @PostMapping("/generate")
    public ResponseEntity<?> generateAnalytics(HttpServletRequest request) {
        try {
            Long userId = getUserIdFromRequest(request);
            Analytics analytics = analyticsService.generateAnalytics(userId);
            return ResponseEntity.ok(analytics);
        } catch (RuntimeException e) {
            // Log the actual error for debugging
            System.err.println("Error in generateAnalytics: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(401).body(Map.of("error", e.getMessage() != null ? e.getMessage() : "Unauthorized"));
        } catch (Exception e) {
            // Log unexpected errors
            System.err.println("Unexpected error in generateAnalytics: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(401).body(Map.of("error", "Unauthorized"));
        }
    }
    
    private Long getUserIdFromRequest(HttpServletRequest request) {
        String token = extractToken(request);
        if (token == null) {
            throw new RuntimeException("No token found in request");
        }
        try {
            String username = jwtUtil.extractUsername(token);
            if (username == null) {
                throw new RuntimeException("Invalid token: could not extract username");
            }
            User user = userService.findByUsername(username);
            if (user == null) {
                throw new RuntimeException("User not found: " + username);
            }
            return user.getId();
        } catch (Exception e) {
            throw new RuntimeException("Token validation failed: " + e.getMessage(), e);
        }
    }
    
    private String extractToken(HttpServletRequest request) {
        String bearerToken = request.getHeader("Authorization");
        if (bearerToken != null && bearerToken.startsWith("Bearer ")) {
            return bearerToken.substring(7);
        }
        return null;
    }
}

