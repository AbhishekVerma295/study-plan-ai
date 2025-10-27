package com.studymate.config;

import com.studymate.model.Subject;
import com.studymate.model.User;
import com.studymate.repository.SubjectRepository;
import com.studymate.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.LocalDate;
import java.util.Optional;

@Configuration
public class DataSeeder {

    @Bean
    CommandLineRunner initDatabase(UserRepository userRepository, SubjectRepository subjectRepository) {
        return args -> {
            // Create demo user if not exists
            Optional<User> existingUser = userRepository.findByUsername("demo");
            User demoUser;
            if (existingUser.isEmpty()) {
                demoUser = new User();
                demoUser.setUsername("demo");
                demoUser.setPassword("demo"); // NOT SECURE: for demo only
                demoUser = userRepository.save(demoUser);
                System.out.println("✓ Created demo user");

                // Add sample subjects
                Subject math = new Subject();
                math.setName("Mathematics");
                math.setDifficulty(4);
                math.setHoursRequired(20);
                math.setExamDate(LocalDate.now().plusDays(30));
                math.setUser(demoUser);
                subjectRepository.save(math);

                Subject physics = new Subject();
                physics.setName("Physics");
                physics.setDifficulty(5);
                physics.setHoursRequired(25);
                physics.setExamDate(LocalDate.now().plusDays(35));
                physics.setUser(demoUser);
                subjectRepository.save(physics);

                Subject chemistry = new Subject();
                chemistry.setName("Chemistry");
                chemistry.setDifficulty(3);
                chemistry.setHoursRequired(15);
                chemistry.setExamDate(LocalDate.now().plusDays(28));
                chemistry.setUser(demoUser);
                subjectRepository.save(chemistry);

                System.out.println("✓ Seeded sample subjects for demo user");
            } else {
                System.out.println("✓ Demo user already exists");
            }
        };
    }
}
