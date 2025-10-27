package com.studymate.service;

import com.studymate.model.Subject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.http.*;

import java.util.*;
import java.util.stream.Collectors;

/**
 * Enhanced AI Service with actual OpenAI integration
 * Uncomment the callOpenAI method and add spring-boot-starter-web dependency to use
 */
@Service
public class AIServiceEnhanced {

    @Value("${ai.openai.api-key:}")
    private String apiKey;

    @Value("${ai.model:gpt-4o-mini}")
    private String model;

    private static final String OPENAI_API_URL = "https://api.openai.com/v1/chat/completions";

    public Map<String, Object> generateStudyPlan(List<Subject> subjects, int days, int hoursPerDay) {
        if (apiKey == null || apiKey.isBlank()) {
            return mockResponse(subjects, days, hoursPerDay);
        }

        try {
            String prompt = buildPrompt(subjects, days, hoursPerDay);
            String aiResponse = callOpenAI(prompt);
            return parseAIResponse(aiResponse, subjects, days, hoursPerDay);
        } catch (Exception e) {
            System.err.println("AI API call failed: " + e.getMessage());
            return mockResponse(subjects, days, hoursPerDay);
        }
    }

    private String buildPrompt(List<Subject> subjects, int days, int hoursPerDay) {
        StringBuilder sb = new StringBuilder();
        sb.append("Create a personalized study schedule for the following subjects:\n\n");
        
        for (Subject s : subjects) {
            sb.append(String.format("- %s: Difficulty %d/5, %d hours needed, Exam on %s\n",
                    s.getName(), s.getDifficulty(), s.getHoursRequired(), s.getExamDate()));
        }
        
        sb.append(String.format("\nConstraints:\n- Study period: %d days\n- Available hours per day: %d\n", days, hoursPerDay));
        sb.append("\nProvide a JSON response with daily allocations and study tips.");
        
        return sb.toString();
    }

    /**
     * Uncomment this method to enable actual OpenAI API calls
     * Requires: spring-boot-starter-web (already included)
     */
    private String callOpenAI(String prompt) {
        RestTemplate restTemplate = new RestTemplate();
        
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.setBearerAuth(apiKey);
        
        Map<String, Object> requestBody = new HashMap<>();
        requestBody.put("model", model);
        requestBody.put("messages", List.of(
            Map.of("role", "system", "content", "You are a helpful study planning assistant."),
            Map.of("role", "user", "content", prompt)
        ));
        requestBody.put("temperature", 0.7);
        requestBody.put("max_tokens", 1000);
        
        HttpEntity<Map<String, Object>> request = new HttpEntity<>(requestBody, headers);
        
        try {
            ResponseEntity<Map> response = restTemplate.exchange(
                OPENAI_API_URL,
                HttpMethod.POST,
                request,
                Map.class
            );
            
            Map<String, Object> body = response.getBody();
            if (body != null && body.containsKey("choices")) {
                List<Map<String, Object>> choices = (List<Map<String, Object>>) body.get("choices");
                if (!choices.isEmpty()) {
                    Map<String, Object> message = (Map<String, Object>) choices.get(0).get("message");
                    return (String) message.get("content");
                }
            }
        } catch (Exception e) {
            throw new RuntimeException("OpenAI API call failed: " + e.getMessage());
        }
        
        return "";
    }

    private Map<String, Object> parseAIResponse(String aiResponse, List<Subject> subjects, int days, int hoursPerDay) {
        Map<String, Object> result = new HashMap<>();
        result.put("provider", "openai");
        result.put("model", model);
        result.put("aiSuggestion", aiResponse);
        result.put("days", days);
        result.put("hoursPerDay", hoursPerDay);
        return result;
    }

    private Map<String, Object> mockResponse(List<Subject> subjects, int days, int hoursPerDay) {
        Map<String, Object> response = new HashMap<>();
        response.put("provider", "mock");
        response.put("model", "baseline-algorithm");
        response.put("note", "No API key configured. Using baseline scheduling algorithm.");
        response.put("days", days);
        response.put("hoursPerDay", hoursPerDay);
        response.put("subjectsCount", subjects.size());
        
        // Generate simple suggestions
        String suggestions = subjects.stream()
            .map(s -> String.format("• %s: Focus on %s topics, allocate %d%% of study time",
                s.getName(),
                s.getDifficulty() >= 4 ? "challenging" : "core",
                Math.round(100.0 * s.getHoursRequired() / subjects.stream().mapToInt(Subject::getHoursRequired).sum())))
            .collect(Collectors.joining("\n"));
        
        response.put("suggestions", suggestions);
        return response;
    }
}
