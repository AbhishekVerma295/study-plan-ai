package com.studymate.repository;

import com.studymate.model.Schedule;
import com.studymate.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;

public interface ScheduleRepository extends JpaRepository<Schedule, Long> {
    List<Schedule> findBySubject_User(User user);
    List<Schedule> findByDateBetweenAndSubject_User(LocalDate start, LocalDate end, User user);
}
