package com.jobportal.controller;

import com.jobportal.model.User;
import com.jobportal.model.Company;
import com.jobportal.model.Job;
import com.jobportal.repository.*;
import com.jobportal.security.UserDetailsImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/analytics")
public class AnalyticsController {

    @Autowired
    private JobRepository jobRepository;

    @Autowired
    private ApplicationRepository applicationRepository;

    @Autowired
    private CompanyRepository companyRepository;

    @Autowired
    private UserRepository userRepository;

    @GetMapping("/recruiter/stats")
    @PreAuthorize("hasRole('RECRUITER')")
    public ResponseEntity<?> getRecruiterStats() {
        UserDetailsImpl userDetails = (UserDetailsImpl) SecurityContextHolder.getContext().getAuthentication()
                .getPrincipal();
        User user = userRepository.findById(userDetails.getId())
                .orElseThrow(() -> new RuntimeException("Error: User not found"));
        Company company = companyRepository.findByRecruiter(user)
                .orElseThrow(() -> new RuntimeException("Error: Company not found"));

        List<Job> myJobs = jobRepository.findByCompany(company);
        long totalJobs = myJobs.size();
        long totalApplications = myJobs.stream()
                .mapToLong(job -> applicationRepository.findByJob(job).size())
                .sum();

        Map<String, Object> stats = new HashMap<>();
        stats.put("totalJobs", Long.valueOf(totalJobs));
        stats.put("totalApplications", Long.valueOf(totalApplications));
        stats.put("hiredCount", Long.valueOf(0));

        return ResponseEntity.ok(stats);
    }

    @GetMapping("/admin/trends")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> getAdminTrends() {
        // Simple aggregation for trends
        Map<String, Object> trends = new HashMap<>();
        trends.put("userGrowth", userRepository.count());
        trends.put("jobGrowth", jobRepository.count());
        return ResponseEntity.ok(trends);
    }
}
