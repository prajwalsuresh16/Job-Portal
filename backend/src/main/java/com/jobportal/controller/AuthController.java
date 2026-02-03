package com.jobportal.controller;

import com.jobportal.dto.*;
import com.jobportal.model.AppRole;
import com.jobportal.model.EmailVerification;
import com.jobportal.model.Role;
import com.jobportal.model.User;
import com.jobportal.repository.*;
import com.jobportal.security.JwtUtils;
import com.jobportal.security.UserDetailsImpl;
import com.jobportal.service.EmailService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.List;
import java.util.Random;
import java.util.Set;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    @Autowired
    AuthenticationManager authenticationManager;

    @Autowired
    UserRepository userRepository;

    @Autowired
    RoleRepository roleRepository;

    @Autowired
    BCryptPasswordEncoder encoder;

    @Autowired
    JwtUtils jwtUtils;

    @Autowired
    private EmailService emailService;

    @Autowired
    private EmailVerificationRepository emailVerificationRepository;

    @PostMapping("/signin")
    public ResponseEntity<?> authenticateUser(@Valid @RequestBody LoginRequest loginRequest) {
        System.out.println("DEBUG: Signin attempt for: " + loginRequest.getEmail());
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(loginRequest.getEmail(), loginRequest.getPassword()));

        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();

        // User is always allowed (bypassing enabled check)

        SecurityContextHolder.getContext().setAuthentication(authentication);
        String jwt = jwtUtils.generateJwtToken(authentication);

        List<String> roles = userDetails.getAuthorities().stream()
                .map(item -> item.getAuthority())
                .collect(Collectors.toList());

        return ResponseEntity.ok(new JwtResponse(jwt,
                userDetails.getId(),
                userDetails.getUsername(),
                roles));
    }

    @PostMapping("/send-otp")
    public ResponseEntity<?> sendOtp(@RequestParam String email) {
        if (userRepository.existsByEmail(email)) {
            return ResponseEntity.badRequest().body(new MessageResponse("Error: Email is already in use!"));
        }

        String otp = String.format("%06d", new Random().nextInt(999999));
        EmailVerification verification = emailVerificationRepository.findByEmail(email)
                .orElse(new EmailVerification());

        verification.setEmail(email);
        verification.setOtp(otp);
        verification.setExpiryDate(LocalDateTime.now().plusMinutes(10));
        emailVerificationRepository.save(verification);

        emailService.sendEmail(email, "Registration OTP",
                "Your verification code is: <b>" + otp + "</b>. This code expires in 10 minutes.");

        return ResponseEntity.ok(new MessageResponse("OTP sent to " + email));
    }

    @PostMapping("/signup")
    public ResponseEntity<?> registerUser(@Valid @RequestBody SignupRequest signUpRequest) {
        if (userRepository.existsByEmail(signUpRequest.getEmail())) {
            return ResponseEntity.badRequest().body(new MessageResponse("Error: Email is already in use!"));
        }

        // Bypassing OTP verification as requested

        // Create new user's account
        String username = signUpRequest.getEmail().split("@")[0];
        User user = new User(username, signUpRequest.getEmail(),
                encoder.encode(signUpRequest.getPassword()));
        user.setEnabled(true); // User is verified by OTP

        Set<String> strRoles = signUpRequest.getRole();
        Set<Role> roles = new HashSet<>();

        if (strRoles != null) {
            strRoles.forEach(role -> {
                switch (role) {
                    case "admin":
                        Role adminRole = roleRepository.findByName(AppRole.ROLE_ADMIN)
                                .orElseThrow(() -> new RuntimeException("Error: Role is not found."));
                        roles.add(adminRole);
                        break;
                    case "recruiter":
                        Role recruiterRole = roleRepository.findByName(AppRole.ROLE_RECRUITER)
                                .orElseThrow(() -> new RuntimeException("Error: Role is not found."));
                        roles.add(recruiterRole);
                        break;
                    case "jobseeker":
                    default:
                        Role userRole = roleRepository.findByName(AppRole.ROLE_JOB_SEEKER)
                                .orElseThrow(() -> new RuntimeException("Error: Role is not found."));
                        roles.add(userRole);
                }
            });
        } else {
            Role userRole = roleRepository.findByName(AppRole.ROLE_JOB_SEEKER)
                    .orElseThrow(() -> new RuntimeException("Error: Role is not found."));
            roles.add(userRole);
        }

        user.setRoles(roles);
        userRepository.save(user);

        return ResponseEntity.ok(new MessageResponse("User registered successfully!"));
    }

    @GetMapping("/confirm-account")
    @Deprecated
    public ResponseEntity<?> confirmRegistration(@RequestParam("token") String token) {
        return ResponseEntity.badRequest()
                .body(new MessageResponse("This method is deprecated. Please use OTP verification."));
    }
}
