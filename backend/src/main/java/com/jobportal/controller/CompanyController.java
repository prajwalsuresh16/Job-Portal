package com.jobportal.controller;

import com.jobportal.model.Company;
import com.jobportal.model.User;
import com.jobportal.repository.CompanyRepository;
import com.jobportal.repository.UserRepository;
import com.jobportal.security.UserDetailsImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/companies")
public class CompanyController {
        @Autowired
        private CompanyRepository companyRepository;

        @Autowired
        private UserRepository userRepository;

        @GetMapping("/me")
        @PreAuthorize("hasRole('RECRUITER')")
        public ResponseEntity<?> getMyCompany() {
                UserDetailsImpl userDetails = (UserDetailsImpl) SecurityContextHolder.getContext().getAuthentication()
                                .getPrincipal();
                User user = userRepository.findById(userDetails.getId())
                                .orElseThrow(() -> new RuntimeException("Error: User not found"));
                Company company = companyRepository.findByRecruiter(user)
                                .orElse(new Company());
                return ResponseEntity.ok(company);
        }

        @PostMapping("/me")
        @PreAuthorize("hasRole('RECRUITER')")
        public ResponseEntity<?> updateCompany(@RequestBody Company companyRequest) {
                UserDetailsImpl userDetails = (UserDetailsImpl) SecurityContextHolder.getContext().getAuthentication()
                                .getPrincipal();
                User user = userRepository.findById(userDetails.getId())
                                .orElseThrow(() -> new RuntimeException("Error: User not found"));

                Company company = companyRepository.findByRecruiter(user)
                                .orElse(new Company());

                company.setName(companyRequest.getName());
                company.setDescription(companyRequest.getDescription());
                company.setWebsite(companyRequest.getWebsite());
                company.setLocation(companyRequest.getLocation());
                company.setLogo(companyRequest.getLogo());
                company.setRecruiter(user);

                companyRepository.save(company);
                return ResponseEntity.ok(company);
        }
}
