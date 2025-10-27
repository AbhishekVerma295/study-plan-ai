package com.studymate.controller;

import com.studymate.model.Schedule;
import com.studymate.model.Subject;
import com.studymate.model.User;
import com.studymate.service.ScheduleService;
import com.studymate.service.SubjectService;
import com.studymate.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@CrossOrigin
public class StudyMateController {

    private final SubjectService subjectService;
    private final ScheduleService scheduleService;
    private final UserService userService;

    public StudyMateController(SubjectService subjectService, ScheduleService scheduleService, UserService userService) {
        this.subjectService = subjectService;
        this.scheduleService = scheduleService;
        this.userService = userService;
    }

    private User getCurrentUser() {
        // For demo: always use a demo user
        return userService.ensureDemoUser();
    }

    // Subjects
    @GetMapping("/subjects")
    public List<Subject> getSubjects() {
        return subjectService.getSubjects(getCurrentUser());
    }

    @PostMapping("/subjects")
    public Subject addSubject(@RequestBody Subject subject) {
        return subjectService.addSubject(subject, getCurrentUser());
    }

    // Schedule
    @PostMapping("/schedule/generate")
    public List<Schedule> generateSchedule(@RequestParam(defaultValue = "7") int days,
                                           @RequestParam(defaultValue = "4") int hoursPerDay) {
        return scheduleService.generateSchedule(getCurrentUser(), days, hoursPerDay);
    }

    @GetMapping("/schedule")
    public List<Schedule> getSchedule() {
        return scheduleService.getSchedule(getCurrentUser());
    }

    @DeleteMapping("/schedule/{id}")
    public ResponseEntity<Void> deleteSchedule(@PathVariable Long id) {
        scheduleService.deleteSchedule(id);
        return ResponseEntity.noContent().build();
    }

    // Optional login (mock)
    @PostMapping("/user/login")
    public ResponseEntity<User> login(@RequestBody User req) {
        // Demo only: return demo user without JWT
        User u = userService.ensureDemoUser();
        return ResponseEntity.ok(u);
    }
}
