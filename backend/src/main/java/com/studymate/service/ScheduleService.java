package com.studymate.service;

import com.studymate.model.Schedule;
import com.studymate.model.Subject;
import com.studymate.model.User;
import com.studymate.repository.ScheduleRepository;
import com.studymate.repository.SubjectRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.*;

@Service
public class ScheduleService {
    private final ScheduleRepository scheduleRepository;
    private final SubjectRepository subjectRepository;
    private final UniversalAIService universalAIService;

    public ScheduleService(ScheduleRepository scheduleRepository, SubjectRepository subjectRepository, UniversalAIService universalAIService) {
        this.scheduleRepository = scheduleRepository;
        this.subjectRepository = subjectRepository;
        this.universalAIService = universalAIService;
    }

    public List<Schedule> getSchedule(User user) {
        return scheduleRepository.findBySubject_User(user);
    }

    @Transactional
    public List<Schedule> generateSchedule(User user, int days, int hoursPerDay) {
        List<Subject> subjects = subjectRepository.findByUser(user);
        // Call Universal AI Service (supports multiple providers)
        Map<String, Object> aiPlan = universalAIService.generateStudyPlan(subjects, days, hoursPerDay);

        // Simple baseline algorithm: distribute hours evenly over next N days by subject weight (difficulty * hoursRequired)
        LocalDate start = LocalDate.now();
        LocalDate end = start.plusDays(days - 1);

        // Clear existing schedule in window
        List<Schedule> existing = scheduleRepository.findByDateBetweenAndSubject_User(start, end, user);
        scheduleRepository.deleteAll(existing);

        int totalWeight = subjects.stream().mapToInt(s -> Math.max(1, s.getDifficulty()) * Math.max(1, s.getHoursRequired())).sum();
        if (totalWeight == 0) return Collections.emptyList();

        List<Schedule> result = new ArrayList<>();
        for (int i = 0; i < days; i++) {
            LocalDate date = start.plusDays(i);
            for (Subject s : subjects) {
                int weight = Math.max(1, s.getDifficulty()) * Math.max(1, s.getHoursRequired());
                int alloc = Math.max(0, Math.round((float) hoursPerDay * weight / totalWeight));
                if (alloc > 0) {
                    Schedule sched = new Schedule();
                    sched.setSubject(s);
                    sched.setDate(date);
                    sched.setHoursAllocated(alloc);
                    // Use AI suggestions if available, otherwise use note
                    String notes = aiPlan.containsKey("aiSuggestion") && aiPlan.get("aiSuggestion") != null
                        ? "AI: " + aiPlan.get("aiSuggestion").toString().substring(0, Math.min(100, aiPlan.get("aiSuggestion").toString().length())) + "..."
                        : "Auto-generated; " + aiPlan.getOrDefault("note", "Basic algorithm used");
                    sched.setNotes(notes);
                    result.add(scheduleRepository.save(sched));
                }
            }
        }
        return result;
    }

    public void deleteSchedule(Long id) {
        scheduleRepository.deleteById(id);
    }
}
