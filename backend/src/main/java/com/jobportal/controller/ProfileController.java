package com.jobportal.controller;

import com.jobportal.model.Profile;
import com.jobportal.model.User;
import com.jobportal.repository.ProfileRepository;
import com.jobportal.repository.UserRepository;
import com.jobportal.security.UserDetailsImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/profiles")
public class ProfileController {
        @Autowired
        private ProfileRepository profileRepository;

        @Autowired
        private UserRepository userRepository;

        @GetMapping("/me")
        public ResponseEntity<?> getMyProfile() {
                UserDetailsImpl userDetails = (UserDetailsImpl) SecurityContextHolder.getContext().getAuthentication()
                                .getPrincipal();
                User user = userRepository.findById(userDetails.getId())
                                .orElseThrow(() -> new RuntimeException("Error: User not found"));
                Profile profile = profileRepository.findByUser(user)
                                .orElse(new Profile());
                return ResponseEntity.ok(profile);
        }

        @PostMapping("/me")
        public ResponseEntity<?> updateProfile(@RequestBody Profile profileRequest) {
                UserDetailsImpl userDetails = (UserDetailsImpl) SecurityContextHolder.getContext().getAuthentication()
                                .getPrincipal();
                User user = userRepository.findById(userDetails.getId())
                                .orElseThrow(() -> new RuntimeException("Error: User not found"));

                Profile profile = profileRepository.findByUser(user)
                                .orElse(new Profile());

                profile.setFullName(profileRequest.getFullName());
                profile.setPhoneNumber(profileRequest.getPhoneNumber());
                profile.setBio(profileRequest.getBio());
                profile.setSkills(profileRequest.getSkills());
                profile.setExperience(profileRequest.getExperience());
                profile.setEducation(profileRequest.getEducation());
                profile.setUser(user);

                profileRepository.save(profile);
                return ResponseEntity.ok(profile);
        }
}
