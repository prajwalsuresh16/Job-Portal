package com.jobportal.controller;

import com.jobportal.model.Company;
import com.jobportal.model.Job;
import com.jobportal.model.User;
import com.jobportal.repository.CompanyRepository;
import com.jobportal.repository.JobRepository;
import com.jobportal.repository.UserRepository;
import com.jobportal.security.UserDetailsImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/jobs")
public class JobController {
        @Autowired
        private JobRepository jobRepository;

        @Autowired
        private CompanyRepository companyRepository;

        @Autowired
        private UserRepository userRepository;

        @Autowired
        private com.jobportal.repository.ApplicationRepository applicationRepository;

        @GetMapping
        public ResponseEntity<List<Job>> getAllActiveJobs() {
                return ResponseEntity.ok(jobRepository.findByActiveTrue());
        }

        @GetMapping("/search")
        public ResponseEntity<List<Job>> searchJobs(@RequestParam String query) {
                return ResponseEntity
                                .ok(jobRepository.findByTitleContainingIgnoreCaseOrDescriptionContainingIgnoreCase(
                                                query, query));
        }

        @GetMapping("/recruiter/my")
        @PreAuthorize("hasRole('RECRUITER')")
        public ResponseEntity<List<Job>> getRecruiterJobs() {
                UserDetailsImpl userDetails = (UserDetailsImpl) SecurityContextHolder.getContext().getAuthentication()
                                .getPrincipal();
                User user = userRepository.findById(userDetails.getId())
                                .orElseThrow(() -> new RuntimeException("Error: User not found"));
                Company company = companyRepository.findByRecruiter(user)
                                .orElseThrow(() -> new RuntimeException("Error: Company not found for recruiter"));

                List<Job> jobs = jobRepository.findByCompany(company);
                for (Job job : jobs) {
                        job.setApplicationCount(applicationRepository.countByJob(job));
                }
                return ResponseEntity.ok(jobs);
        }

        @PostMapping
        @PreAuthorize("hasRole('RECRUITER')")
        public ResponseEntity<?> postJob(@RequestBody Job job) {
                UserDetailsImpl userDetails = (UserDetailsImpl) SecurityContextHolder.getContext().getAuthentication()
                                .getPrincipal();
                User user = userRepository.findById(userDetails.getId())
                                .orElseThrow(() -> new RuntimeException("Error: User not found"));
                Company company = companyRepository.findByRecruiter(user)
                                .orElseThrow(() -> new RuntimeException("Error: Company not found for recruiter"));

                job.setCompany(company);
                jobRepository.save(job);
                return ResponseEntity.ok(job);
        }

        @PutMapping("/{id}")
        @PreAuthorize("hasRole('RECRUITER')")
        public ResponseEntity<?> updateJob(@PathVariable Long id, @RequestBody Job jobRequest) {
                Job job = jobRepository.findById(id)
                                .orElseThrow(() -> new RuntimeException("Error: Job not found"));

                // Add ownership check here maybe
                if (jobRequest.getTitle() != null)
                        job.setTitle(jobRequest.getTitle());
                if (jobRequest.getDescription() != null)
                        job.setDescription(jobRequest.getDescription());
                if (jobRequest.getRequirements() != null)
                        job.setRequirements(jobRequest.getRequirements());
                if (jobRequest.getLocation() != null)
                        job.setLocation(jobRequest.getLocation());
                if (jobRequest.getSalaryRange() != null)
                        job.setSalaryRange(jobRequest.getSalaryRange());
                if (jobRequest.getJobType() != null)
                        job.setJobType(jobRequest.getJobType());
                if (jobRequest.getExperienceLevel() != null)
                        job.setExperienceLevel(jobRequest.getExperienceLevel());
                job.setActive(jobRequest.isActive());

                jobRepository.save(job);
                return ResponseEntity.ok(job);
        }

        @PostMapping("/{id}/close")
        @PreAuthorize("hasRole('RECRUITER')")
        public ResponseEntity<?> closeJob(@PathVariable Long id) {
                Job job = jobRepository.findById(id)
                                .orElseThrow(() -> new RuntimeException("Error: Job not found"));

                // Verify ownership (optional but recommended)
                UserDetailsImpl userDetails = (UserDetailsImpl) SecurityContextHolder.getContext().getAuthentication()
                                .getPrincipal();
                if (!job.getCompany().getRecruiter().getId().equals(userDetails.getId())) {
                        return ResponseEntity.status(403).body("Error: You are not authorized to close this job");
                }

                job.setActive(false);
                jobRepository.save(job);

                List<com.jobportal.model.Application> applications = applicationRepository.findByJob(job);
                for (com.jobportal.model.Application app : applications) {
                        if (app.getStatus() != com.jobportal.model.ApplicationStatus.SELECTED) {
                                app.setStatus(com.jobportal.model.ApplicationStatus.REJECTED);
                                applicationRepository.save(app);
                        }
                }

                return ResponseEntity.ok("Job closed and pending applications rejected.");
        }
}
