package com.studymate.service;

import com.studymate.model.User;
import com.studymate.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class UserService {
    private final UserRepository userRepository;

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public User ensureDemoUser() {
        Optional<User> existing = userRepository.findByUsername("demo");
        return existing.orElseGet(() -> {
            User u = new User();
            u.setUsername("demo");
            u.setPassword("demo"); // NOT SECURE: for demo only
            return userRepository.save(u);
        });
    }
}
