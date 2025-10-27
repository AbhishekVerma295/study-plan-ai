package com.studymate.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.time.LocalDate;

@Entity
@Table(name = "schedule")
public class Schedule {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "subject_id")
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler", "user"})
    private Subject subject;

    private LocalDate date;

    @Positive
    private int hoursAllocated;

    private String notes;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Subject getSubject() { return subject; }
    public void setSubject(Subject subject) { this.subject = subject; }
    public LocalDate getDate() { return date; }
    public void setDate(LocalDate date) { this.date = date; }
    public int getHoursAllocated() { return hoursAllocated; }
    public void setHoursAllocated(int hoursAllocated) { this.hoursAllocated = hoursAllocated; }
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
}
