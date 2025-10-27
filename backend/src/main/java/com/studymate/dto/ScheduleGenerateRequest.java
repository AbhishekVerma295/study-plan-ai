package com.studymate.dto;

public class ScheduleGenerateRequest {
    private int days = 7;
    private int hoursPerDay = 4;

    public int getDays() { return days; }
    public void setDays(int days) { this.days = days; }
    public int getHoursPerDay() { return hoursPerDay; }
    public void setHoursPerDay(int hoursPerDay) { this.hoursPerDay = hoursPerDay; }
}
