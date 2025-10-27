package com.studymate.service;

import com.studymate.model.Subject;
import com.studymate.model.User;
import com.studymate.repository.SubjectRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class SubjectService {
    private final SubjectRepository subjectRepository;

    public SubjectService(SubjectRepository subjectRepository) {
        this.subjectRepository = subjectRepository;
    }

    public List<Subject> getSubjects(User user) {
        return subjectRepository.findByUser(user);
    }

    public Subject addSubject(Subject subject, User user) {
        subject.setUser(user);
        return subjectRepository.save(subject);
    }
}
