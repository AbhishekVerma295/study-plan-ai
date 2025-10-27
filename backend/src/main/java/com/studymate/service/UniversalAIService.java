package com.studymate.service;

import com.studymate.model.Subject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.http.*;

import java.util.*;
import java.util.stream.Collectors;

/**
 * Universal AI Service supporting multiple free AI providers
 * Supports: OpenAI, Groq, Hugging Face, Cohere, and local mock
 */
@Service
public class UniversalAIService {

    @Value("${AI_PROVIDER:mock}")
    private String aiProvider;

    // OpenAI
    @Value("${OPENAI_API_KEY:}")
    private String openaiApiKey;

    @Value("${AI_OPENAI_MODEL:gpt-4o-mini}")
    private String openaiModel;

    // Groq (Free & Fast)
    @Value("${AI_GROQ_API_KEY:}")
    private String groqApiKey;

    @Value("${AI_GROQ_MODEL:llama3-8b-8192}")
    private String groqModel;

    // Hugging Face (Free)
    @Value("${AI_HUGGINGFACE_API_KEY:}")
    private String hfApiKey;

    @Value("${AI_HUGGINGFACE_MODEL:microsoft/DialoGPT-medium}")
    private String hfModel;

    // Cohere (Free tier)
    @Value("${AI_COHERE_API_KEY:}")
    private String cohereApiKey;

    @Value("${AI_COHERE_MODEL:command-light}")
    private String cohereModel;

    // API URLs
    private static final String OPENAI_URL = "https://api.openai.com/v1/chat/completions";
    private static final String GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
    private static final String HF_URL = "https://api-inference.huggingface.co/models/";
    private static final String COHERE_URL = "https://api.cohere.ai/v1/generate";

    public Map<String, Object> generateStudyPlan(List<Subject> subjects, int days, int hoursPerDay) {
        try {
            String prompt = buildPrompt(subjects, days, hoursPerDay);
            String aiResponse = callAI(prompt);
            return parseAIResponse(aiResponse, subjects, days, hoursPerDay);
        } catch (Exception e) {
            System.err.println("AI API call failed: " + e.getMessage());
            return mockResponse(subjects, days, hoursPerDay);
        }
    }

    private String callAI(String prompt) {
        switch (aiProvider.toLowerCase()) {
            case "openai":
                return callOpenAI(prompt);
            case "groq":
                return callGroq(prompt);
            case "huggingface":
            case "hf":
                return callHuggingFace(prompt);
            case "cohere":
                return callCohere(prompt);
            default:
                return "Mock AI response - configure a real AI provider for personalized suggestions.";
        }
    }

    private String callOpenAI(String prompt) {
        if (openaiApiKey == null || openaiApiKey.isBlank()) {
            throw new RuntimeException("OpenAI API key not configured");
        }

        RestTemplate restTemplate = new RestTemplate();
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.setBearerAuth(openaiApiKey);

        Map<String, Object> requestBody = new HashMap<>();
        requestBody.put("model", openaiModel);
        requestBody.put("messages", List.of(
            Map.of("role", "system", "content", "You are a helpful study planning assistant. Provide concise, actionable study advice."),
            Map.of("role", "user", "content", prompt)
        ));
        requestBody.put("temperature", 0.7);
        requestBody.put("max_tokens", 500);

        HttpEntity<Map<String, Object>> request = new HttpEntity<>(requestBody, headers);
        ResponseEntity<Map> response = restTemplate.exchange(OPENAI_URL, HttpMethod.POST, request, Map.class);

        return extractOpenAIResponse(response.getBody());
    }

    private String callGroq(String prompt) {
        if (groqApiKey == null || groqApiKey.isBlank() || "your_groq_key_here".equals(groqApiKey)) {
            throw new RuntimeException("Groq API key not configured. Please set AI_GROQ_API_KEY in .env file");
        }

        System.out.println("Calling Groq API with model: " + groqModel);
        
        RestTemplate restTemplate = new RestTemplate();
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.setBearerAuth(groqApiKey);

        Map<String, Object> requestBody = new HashMap<>();
        requestBody.put("model", groqModel);
        requestBody.put("messages", List.of(
            Map.of("role", "system", "content", "You are a helpful study planning assistant. Provide concise, actionable study advice in 2-3 sentences per subject."),
            Map.of("role", "user", "content", prompt)
        ));
        requestBody.put("temperature", 0.7);
        requestBody.put("max_tokens", 300);

        HttpEntity<Map<String, Object>> request = new HttpEntity<>(requestBody, headers);
        
        try {
            ResponseEntity<Map> response = restTemplate.exchange(GROQ_URL, HttpMethod.POST, request, Map.class);
            System.out.println("Groq API call successful");
            return extractOpenAIResponse(response.getBody()); // Groq uses OpenAI-compatible format
        } catch (Exception e) {
            System.err.println("Groq API call failed: " + e.getMessage());
            throw new RuntimeException("Groq API call failed: " + e.getMessage());
        }
    }

    private String callHuggingFace(String prompt) {
        if (hfApiKey == null || hfApiKey.isBlank()) {
            throw new RuntimeException("Hugging Face API key not configured");
        }

        RestTemplate restTemplate = new RestTemplate();
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.setBearerAuth(hfApiKey);

        Map<String, Object> requestBody = new HashMap<>();
        requestBody.put("inputs", prompt);
        requestBody.put("parameters", Map.of(
            "max_new_tokens", 200,
            "temperature", 0.7,
            "return_full_text", false
        ));

        HttpEntity<Map<String, Object>> request = new HttpEntity<>(requestBody, headers);
        String url = HF_URL + hfModel;
        ResponseEntity<List> response = restTemplate.exchange(url, HttpMethod.POST, request, List.class);

        List<Map<String, Object>> results = response.getBody();
        if (results != null && !results.isEmpty()) {
            return (String) results.get(0).get("generated_text");
        }
        throw new RuntimeException("No response from Hugging Face");
    }

    private String callCohere(String prompt) {
        if (cohereApiKey == null || cohereApiKey.isBlank()) {
            throw new RuntimeException("Cohere API key not configured");
        }

        RestTemplate restTemplate = new RestTemplate();
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.set("Authorization", "Bearer " + cohereApiKey);

        Map<String, Object> requestBody = new HashMap<>();
        requestBody.put("model", cohereModel);
        requestBody.put("prompt", prompt);
        requestBody.put("max_tokens", 200);
        requestBody.put("temperature", 0.7);

        HttpEntity<Map<String, Object>> request = new HttpEntity<>(requestBody, headers);
        ResponseEntity<Map> response = restTemplate.exchange(COHERE_URL, HttpMethod.POST, request, Map.class);

        Map<String, Object> body = response.getBody();
        if (body != null && body.containsKey("generations")) {
            List<Map<String, Object>> generations = (List<Map<String, Object>>) body.get("generations");
            if (!generations.isEmpty()) {
                return (String) generations.get(0).get("text");
            }
        }
        throw new RuntimeException("No response from Cohere");
    }

    private String extractOpenAIResponse(Map<String, Object> body) {
        if (body != null && body.containsKey("choices")) {
            List<Map<String, Object>> choices = (List<Map<String, Object>>) body.get("choices");
            if (!choices.isEmpty()) {
                Map<String, Object> message = (Map<String, Object>) choices.get(0).get("message");
                return (String) message.get("content");
            }
        }
        throw new RuntimeException("Invalid response format");
    }

    private String buildPrompt(List<Subject> subjects, int days, int hoursPerDay) {
        StringBuilder sb = new StringBuilder();
        sb.append("Create study tips for these subjects:\n");
        
        for (Subject s : subjects) {
            sb.append(String.format("- %s (Difficulty: %d/5, %d hours needed, Exam: %s)\n",
                    s.getName(), s.getDifficulty(), s.getHoursRequired(), s.getExamDate()));
        }
        
        sb.append(String.format("\nSchedule: %d days, %d hours/day. Provide brief study tips for each subject.", days, hoursPerDay));
        return sb.toString();
    }

    private Map<String, Object> parseAIResponse(String aiResponse, List<Subject> subjects, int days, int hoursPerDay) {
        Map<String, Object> result = new HashMap<>();
        result.put("provider", aiProvider);
        result.put("aiSuggestion", aiResponse);
        result.put("days", days);
        result.put("hoursPerDay", hoursPerDay);
        return result;
    }

    private Map<String, Object> mockResponse(List<Subject> subjects, int days, int hoursPerDay) {
        Map<String, Object> response = new HashMap<>();
        response.put("provider", "mock");
        response.put("note", "Using baseline algorithm. For AI suggestions, set AI_PROVIDER=groq and add your Groq API key to .env file");
        response.put("days", days);
        response.put("hoursPerDay", hoursPerDay);
        
        String suggestions = subjects.stream()
            .map(s -> String.format("• %s (Difficulty %d/5): Focus on %s topics, allocate %d%% study time", 
                s.getName(), 
                s.getDifficulty(),
                s.getDifficulty() >= 4 ? "advanced" : "core",
                Math.round(100.0 * s.getHoursRequired() / subjects.stream().mapToInt(Subject::getHoursRequired).sum())))
            .collect(Collectors.joining(". "));
        
        response.put("suggestions", suggestions);
        return response;
    }
}
