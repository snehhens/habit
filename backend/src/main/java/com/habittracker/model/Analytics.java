package com.habittracker.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@Entity
@Table(name = "analytics")
@Data
@NoArgsConstructor
@AllArgsConstructor
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class Analytics {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler", "password", "roles"})
    private User user;
    
    @Column(name = "analytics_date")
    private LocalDate analyticsDate;
    
    @Column(name = "generated_at")
    private LocalDateTime generatedAt;
    
    @Column(name = "total_habits")
    private Integer totalHabits;
    
    @Column(name = "active_habits")
    private Integer activeHabits;
    
    @Column(name = "completed_today")
    private Integer completedToday;
    
    @Column(name = "weekly_completion_rate")
    private Double weeklyCompletionRate;
    
    @Column(name = "monthly_completion_rate")
    private Double monthlyCompletionRate;
    
    @Column(name = "current_streak")
    private Integer currentStreak;
    
    @Column(name = "longest_streak")
    private Integer longestStreak;
    
    @Column(name = "best_performing_habit")
    private String bestPerformingHabit;
    
    @Column(name = "needs_improvement_habit")
    private String needsImprovementHabit;
    
    @Column(name = "weekly_trend", columnDefinition = "JSON")
    @JdbcTypeCode(SqlTypes.JSON)
    private Map<String, Integer> weeklyTrend = new HashMap<>();
    
    @Column(name = "category_performance", columnDefinition = "JSON")
    @JdbcTypeCode(SqlTypes.JSON)
    private Map<String, Double> categoryPerformance = new HashMap<>();
    
    @Column(name = "time_of_day_performance", columnDefinition = "JSON")
    @JdbcTypeCode(SqlTypes.JSON)
    private Map<String, Integer> timeOfDayPerformance = new HashMap<>();
    
    @Column(name = "habit_streaks", columnDefinition = "JSON")
    @JdbcTypeCode(SqlTypes.JSON)
    private Map<String, Integer> habitStreaks = new HashMap<>();
    
    @PrePersist
    protected void onCreate() {
        generatedAt = LocalDateTime.now();
        if (analyticsDate == null) {
            analyticsDate = LocalDate.now();
        }
    }
}

