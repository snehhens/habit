package com.habittracker.repository;

import com.habittracker.model.Habit;
import com.habittracker.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface HabitRepository extends JpaRepository<Habit, Long> {
    List<Habit> findByUser(User user);
    List<Habit> findByUserAndIsActiveTrue(User user);
    List<Habit> findByUserId(Long userId);
}

