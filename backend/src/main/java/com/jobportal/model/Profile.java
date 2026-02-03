package com.jobportal.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "profiles")
@Getter
@Setter
@NoArgsConstructor
public class Profile {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String fullName;
    private String phoneNumber;
    private String bio;

    // Candidate fields
    private String resumeUrl;
    private String skills;
    private String experience;
    private String education;

    @OneToOne
    @JoinColumn(name = "user_id")
    private User user;
}
