package com.habittracker.repository;

import com.habittracker.model.HabitLog;
import com.habittracker.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface HabitLogRepository extends JpaRepository<HabitLog, Long> {
    List<HabitLog> findByUser(User user);
    List<HabitLog> findByUserId(Long userId);
    
    @Query("SELECT h FROM HabitLog h WHERE h.user.id = :userId AND h.logDate BETWEEN :startDate AND :endDate")
    List<HabitLog> findByUserIdAndDateRange(@Param("userId") Long userId, 
                                             @Param("startDate") LocalDate startDate, 
                                             @Param("endDate") LocalDate endDate);
    
    Optional<HabitLog> findByHabitIdAndLogDate(Long habitId, LocalDate logDate);
    
    @Query("SELECT h FROM HabitLog h WHERE h.habit.id = :habitId AND h.logDate = :logDate")
    Optional<HabitLog> findByHabitIdAndLogDateQuery(@Param("habitId") Long habitId, @Param("logDate") LocalDate logDate);
}

