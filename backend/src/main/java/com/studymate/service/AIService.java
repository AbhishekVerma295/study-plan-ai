package com.studymate.service;

import com.studymate.model.Subject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class AIService {

    @Value("${ai.provider:openai}")
    private String provider;

    @Value("${ai.openai.api-key:}")
    private String openAiKey;

    @Value("${ai.model:gpt-4o-mini}")
    private String model;

    // Placeholder: return a simple mock plan until API key is provided
    public Map<String, Object> generateStudyPlan(List<Subject> subjects, int days, int hoursPerDay) {
        Map<String, Object> response = new HashMap<>();
        response.put("provider", provider);
        response.put("model", model);
        response.put("note", openAiKey == null || openAiKey.isBlank() ?
                "No API key configured. Returning mock plan." : "AI call would be executed here.");
        response.put("days", days);
        response.put("hoursPerDay", hoursPerDay);
        response.put("subjectsCount", subjects.size());
        return response;
    }
}
