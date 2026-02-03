package com.jobportal.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import java.time.LocalDateTime;

@Entity
@Table(name = "jobs")
@Getter
@Setter
@NoArgsConstructor
public class Job {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;
    @Column(columnDefinition = "TEXT")
    private String description;
    private String requirements;
    private String location;
    private String salaryRange;
    private String jobType; // Full-time, Part-time, etc.
    private String experienceLevel;

    private LocalDateTime postedAt = LocalDateTime.now();
    private boolean active = true;

    @ManyToOne
    @JoinColumn(name = "company_id")
    private Company company;

    @Transient
    private long applicationCount;
}
