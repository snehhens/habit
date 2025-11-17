package com.habittracker.repository;

import com.habittracker.model.Analytics;
import com.habittracker.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface AnalyticsRepository extends JpaRepository<Analytics, Long> {
    List<Analytics> findByUser(User user);
    List<Analytics> findByUserId(Long userId);
    
    // Get the most recent analytics for a user
    @Query("SELECT a FROM Analytics a WHERE a.user.id = :userId ORDER BY a.generatedAt DESC")
    List<Analytics> findByUserIdOrderByGeneratedAtDesc(@Param("userId") Long userId);
    
    // Get analytics for a specific date
    Optional<Analytics> findByUserIdAndAnalyticsDate(Long userId, LocalDate analyticsDate);
    
    // Get all analytics for a user on a specific date (handles duplicates)
    List<Analytics> findAllByUserIdAndAnalyticsDate(Long userId, LocalDate analyticsDate);
    
    // Delete all analytics for a user on a specific date
    void deleteAllByUserIdAndAnalyticsDate(Long userId, LocalDate analyticsDate);
}

