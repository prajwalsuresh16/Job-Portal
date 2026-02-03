package com.jobportal.controller;

import com.jobportal.model.Application;
import com.jobportal.model.ApplicationStatus;
import com.jobportal.model.Job;
import com.jobportal.model.User;
import com.jobportal.repository.ApplicationRepository;
import com.jobportal.repository.JobRepository;
import com.jobportal.repository.UserRepository;
import com.jobportal.security.UserDetailsImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/applications")
public class ApplicationController {
        @Autowired
        private ApplicationRepository applicationRepository;

        @Autowired
        private JobRepository jobRepository;

        @Autowired
        private UserRepository userRepository;

        @Autowired
        private com.jobportal.service.FileStorageService fileStorageService;

        @PostMapping(value = "/apply/{jobId}", consumes = { "multipart/form-data" })
        @PreAuthorize("hasRole('JOB_SEEKER')")
        public ResponseEntity<?> applyForJob(
                        @PathVariable Long jobId,
                        @RequestPart("file") org.springframework.web.multipart.MultipartFile file,
                        @RequestPart("coverLetter") String coverLetter) {

                UserDetailsImpl userDetails = (UserDetailsImpl) SecurityContextHolder.getContext().getAuthentication()
                                .getPrincipal();
                User user = userRepository.findById(userDetails.getId())
                                .orElseThrow(() -> new RuntimeException("Error: User not found"));
                Job job = jobRepository.findById(jobId)
                                .orElseThrow(() -> new RuntimeException("Error: Job not found"));

                String filename = fileStorageService.saveResume(file);

                Application application = new Application();
                application.setJob(job);
                application.setCandidate(user);
                application.setResumeUrl(filename);
                application.setCoverLetter(coverLetter);

                applicationRepository.save(application);
                return ResponseEntity.ok(application);
        }

        @GetMapping("/resume/{filename}")
        @PreAuthorize("hasRole('RECRUITER') or hasRole('ADMIN')")
        public ResponseEntity<org.springframework.core.io.Resource> getResume(@PathVariable String filename) {
                try {
                        java.nio.file.Path path = fileStorageService.loadResume(filename);
                        org.springframework.core.io.Resource resource = new org.springframework.core.io.UrlResource(
                                        path.toUri());

                        if (resource.exists() || resource.isReadable()) {
                                String contentType = "application/octet-stream";
                                try {
                                        contentType = java.nio.file.Files.probeContentType(path);
                                } catch (java.io.IOException e) {
                                        // fall back to default
                                }

                                return ResponseEntity.ok()
                                                .contentType(org.springframework.http.MediaType
                                                                .parseMediaType(contentType))
                                                .header(org.springframework.http.HttpHeaders.CONTENT_DISPOSITION,
                                                                "inline; filename=\"" + resource.getFilename() + "\"")
                                                .body(resource);
                        } else {
                                throw new RuntimeException("Could not read the file!");
                        }
                } catch (java.net.MalformedURLException e) {
                        throw new RuntimeException("Error: " + e.getMessage());
                }
        }

        @GetMapping("/my")
        @PreAuthorize("hasRole('JOB_SEEKER')")
        public ResponseEntity<List<Application>> getMyApplications() {
                UserDetailsImpl userDetails = (UserDetailsImpl) SecurityContextHolder.getContext().getAuthentication()
                                .getPrincipal();
                User user = userRepository.findById(userDetails.getId())
                                .orElseThrow(() -> new RuntimeException("Error: User not found"));
                return ResponseEntity.ok(applicationRepository.findByCandidate(user));
        }

        @GetMapping("/job/{jobId}")
        @PreAuthorize("hasRole('RECRUITER')")
        public ResponseEntity<List<Application>> getApplicationsByJob(@PathVariable Long jobId) {
                Job job = jobRepository.findById(jobId)
                                .orElseThrow(() -> new RuntimeException("Error: Job not found"));
                return ResponseEntity.ok(applicationRepository.findByJob(job));
        }

        @PatchMapping("/{id}/status")
        @PreAuthorize("hasRole('RECRUITER')")
        public ResponseEntity<?> updateStatus(@PathVariable Long id, @RequestParam ApplicationStatus status) {
                Application application = applicationRepository.findById(id)
                                .orElseThrow(() -> new RuntimeException("Error: Application not found"));
                application.setStatus(status);
                applicationRepository.save(application);
                return ResponseEntity.ok(application);
        }

        @GetMapping("/recruiter/my")
        @PreAuthorize("hasRole('RECRUITER')")
        public ResponseEntity<List<Application>> getRecruiterApplications() {
                UserDetailsImpl userDetails = (UserDetailsImpl) SecurityContextHolder.getContext().getAuthentication()
                                .getPrincipal();
                User user = userRepository.findById(userDetails.getId())
                                .orElseThrow(() -> new RuntimeException("Error: User not found"));
                return ResponseEntity.ok(applicationRepository.findByJob_Company_Recruiter(user));
        }

        @PostMapping("/{applicationId}/request-interview")
        @PreAuthorize("hasRole('RECRUITER')")
        public ResponseEntity<?> requestInterview(@PathVariable Long applicationId) {
                Application app = applicationRepository.findById(applicationId)
                                .orElseThrow(() -> new RuntimeException("Error: Application not found"));
                app.setStatus(ApplicationStatus.INTERVIEW_REQUESTED);
                applicationRepository.save(app);
                return ResponseEntity.ok("Interview requested successfully");
        }

        @PostMapping("/{applicationId}/select-slot")
        @PreAuthorize("hasRole('JOB_SEEKER')")
        public ResponseEntity<?> selectInterviewSlot(@PathVariable Long applicationId,
                        @RequestBody Map<String, String> request) {
                Application app = applicationRepository.findById(applicationId)
                                .orElseThrow(() -> new RuntimeException("Error: Application not found"));

                String slot = request.get("slot");
                if (slot == null || slot.isEmpty()) {
                        return ResponseEntity.badRequest().body("Slot is required");
                }
                app.setInterviewSlot(slot);
                app.setStatus(ApplicationStatus.INTERVIEW_SCHEDULED);
                applicationRepository.save(app);
                return ResponseEntity.ok("Interview scheduled successfully");
        }
}
