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

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/insights")
@CrossOrigin(origins = "*")
public class InsightsController {
    
    @Autowired
    private AnalyticsService analyticsService;
    
    @Autowired
    private UserService userService;
    
    @Autowired
    private JwtUtil jwtUtil;
    
    @GetMapping
    public ResponseEntity<?> getInsights(HttpServletRequest request) {
        try {
            Long userId = getUserIdFromRequest(request);
            Analytics analytics = analyticsService.getAnalytics(userId);
            
            if (analytics == null) {
                return ResponseEntity.status(500).body(Map.of("error", "Failed to generate analytics"));
            }
            
            // Handle null values safely
            Double monthlyRate = analytics.getMonthlyCompletionRate() != null ? analytics.getMonthlyCompletionRate() : 0.0;
            Double weeklyRate = analytics.getWeeklyCompletionRate() != null ? analytics.getWeeklyCompletionRate() : 0.0;
            Integer currentStreak = analytics.getCurrentStreak() != null ? analytics.getCurrentStreak() : 0;
            
            Map<String, Object> insights = new HashMap<>();
            insights.put("performance_analysis", 
                monthlyRate >= 80 ? 
                    "Excellent! You're maintaining outstanding consistency with your habits." :
                    monthlyRate >= 60 ?
                        "Good! You're maintaining decent consistency with your habits." :
                        "You can improve your consistency. Keep working on your habits!");
            
            insights.put("performance_level", 
                monthlyRate >= 80 ? "high" :
                monthlyRate >= 60 ? "medium" : "low");
            
            insights.put("streak_analysis", 
                String.format("Amazing %d-day streak! You're building powerful habits.", currentStreak));
            
            insights.put("load_analysis", 
                "Good habit variety. Make sure you're maintaining balance across different areas.");
            
            insights.put("trend_analysis", 
                weeklyRate >= monthlyRate ?
                    "You're improving! Your recent performance is better than your monthly average." :
                    "You maintain good consistency throughout the week. Great job!");
            
            insights.put("optimal_timing", 
                "Your most productive time appears to be morning. Schedule important habits during this time.");
            
            return ResponseEntity.ok(insights);
        } catch (RuntimeException e) {
            // Log the actual error for debugging
            String errorMsg = e.getMessage();
            System.err.println("Error in getInsights: " + errorMsg);
            e.printStackTrace();
            
            // Check if it's a token-related error
            if (errorMsg != null && (errorMsg.contains("No token") || 
                                     errorMsg.contains("Invalid JWT") || 
                                     errorMsg.contains("expired") ||
                                     errorMsg.contains("Token validation failed"))) {
                return ResponseEntity.status(401).body(Map.of("error", "Unauthorized", "message", errorMsg));
            }
            // For other runtime errors, return 500
            return ResponseEntity.status(500).body(Map.of("error", "Internal server error", "message", errorMsg));
        } catch (Exception e) {
            // Log unexpected errors
            System.err.println("Unexpected error in getInsights: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(500).body(Map.of("error", "Internal server error"));
        }
    }
    
    @GetMapping("/recommendations")
    public ResponseEntity<?> getRecommendations(HttpServletRequest request) {
        try {
            Long userId = getUserIdFromRequest(request);
            Analytics analytics = analyticsService.getAnalytics(userId);
            
            if (analytics == null) {
                return ResponseEntity.status(500).body(Map.of("error", "Failed to generate analytics"));
            }
            
            // Handle null values safely
            Double monthlyRate = analytics.getMonthlyCompletionRate() != null ? analytics.getMonthlyCompletionRate() : 0.0;
            Double weeklyRate = analytics.getWeeklyCompletionRate() != null ? analytics.getWeeklyCompletionRate() : 0.0;
            String needsImprovement = analytics.getNeedsImprovementHabit() != null ? analytics.getNeedsImprovementHabit() : "your habits";
            String bestPerforming = analytics.getBestPerformingHabit() != null ? analytics.getBestPerformingHabit() : "your habits";
            
            Map<String, String> recommendations = new HashMap<>();
            recommendations.put("primary", 
                monthlyRate >= 80 ?
                    "You're ready to level up! Consider adding one new habit that aligns with your goals." :
                    "Focus on maintaining consistency with your current habits before adding new ones.");
            
            recommendations.put("frequency", 
                weeklyRate >= 70 ?
                    "Your current frequency targets are working well. Maintain this consistency." :
                    "Consider adjusting your frequency targets to be more achievable.");
            
            recommendations.put("weak_category", 
                String.format("Your habit '%s' needs attention. Try scheduling it at your most productive time.", 
                    needsImprovement));
            
            recommendations.put("strong_category", 
                String.format("Your habit '%s' is going great! Use this success to motivate other areas.", 
                    bestPerforming));
            
            return ResponseEntity.ok(recommendations);
        } catch (RuntimeException e) {
            // Log the actual error for debugging
            String errorMsg = e.getMessage();
            System.err.println("Error in getRecommendations: " + errorMsg);
            e.printStackTrace();
            
            // Check if it's a token-related error
            if (errorMsg != null && (errorMsg.contains("No token") || 
                                     errorMsg.contains("Invalid JWT") || 
                                     errorMsg.contains("expired") ||
                                     errorMsg.contains("Token validation failed"))) {
                return ResponseEntity.status(401).body(Map.of("error", "Unauthorized", "message", errorMsg));
            }
            // For other runtime errors, return 500
            return ResponseEntity.status(500).body(Map.of("error", "Internal server error", "message", errorMsg));
        } catch (Exception e) {
            // Log unexpected errors
            System.err.println("Unexpected error in getRecommendations: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(500).body(Map.of("error", "Internal server error"));
        }
    }
    
    private Long getUserIdFromRequest(HttpServletRequest request) {
        String token = extractToken(request);
        if (token == null || token.isEmpty()) {
            throw new RuntimeException("No token found in request");
        }
        
        try {
            // Validate token before extracting username
            if (jwtUtil.isTokenExpired(token)) {
                throw new RuntimeException("Token has expired");
            }
            
            String username = jwtUtil.extractUsername(token);
            if (username == null || username.isEmpty()) {
                throw new RuntimeException("Invalid token: could not extract username");
            }
            
            User user = userService.findByUsername(username);
            if (user == null) {
                throw new RuntimeException("User not found: " + username);
            }
            
            return user.getId();
        } catch (RuntimeException e) {
            // Re-throw runtime exceptions as-is
            throw e;
        } catch (Exception e) {
            // Wrap other exceptions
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

