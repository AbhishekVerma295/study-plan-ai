package com.studymate.dto;

import java.time.LocalDate;

public class ScheduleDTO {
    private Long id;
    private SubjectDTO subject;
    private LocalDate date;
    private int hoursAllocated;
    private String notes;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public SubjectDTO getSubject() { return subject; }
    public void setSubject(SubjectDTO subject) { this.subject = subject; }
    public LocalDate getDate() { return date; }
    public void setDate(LocalDate date) { this.date = date; }
    public int getHoursAllocated() { return hoursAllocated; }
    public void setHoursAllocated(int hoursAllocated) { this.hoursAllocated = hoursAllocated; }
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
}
