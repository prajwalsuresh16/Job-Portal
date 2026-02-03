package com.jobportal.controller;

import com.jobportal.model.Job;
import com.jobportal.model.User;
import com.jobportal.repository.JobRepository;
import com.jobportal.repository.UserRepository;
import com.jobportal.security.UserDetailsImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.Set;

@RestController
@RequestMapping("/api/users")
public class UserController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private JobRepository jobRepository;

    @PostMapping("/jobs/{jobId}/save")
    public ResponseEntity<?> toggleSavedJob(@PathVariable Long jobId) {
        UserDetailsImpl userDetails = (UserDetailsImpl) SecurityContextHolder.getContext().getAuthentication()
                .getPrincipal();
        User user = userRepository.findById(userDetails.getId())
                .orElseThrow(() -> new RuntimeException("Error: User not found"));

        Job job = jobRepository.findById(jobId).orElseThrow(() -> new RuntimeException("Error: Job not found"));

        if (user.getSavedJobs().contains(job)) {
            user.getSavedJobs().remove(job);
            userRepository.save(user);
            return ResponseEntity.ok("Job removed from saved jobs");
        } else {
            user.getSavedJobs().add(job);
            userRepository.save(user);
            return ResponseEntity.ok("Job added to saved jobs");
        }
    }

    @GetMapping("/jobs/saved")
    public ResponseEntity<?> getSavedJobs() {
        UserDetailsImpl userDetails = (UserDetailsImpl) SecurityContextHolder.getContext().getAuthentication()
                .getPrincipal();
        User user = userRepository.findById(userDetails.getId())
                .orElseThrow(() -> new RuntimeException("Error: User not found"));
        return ResponseEntity.ok(user.getSavedJobs());
    }
}
