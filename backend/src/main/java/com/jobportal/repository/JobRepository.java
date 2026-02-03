package com.jobportal.repository;

import com.jobportal.model.Job;
import com.jobportal.model.Company;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface JobRepository extends JpaRepository<Job, Long> {
    List<Job> findByCompany(Company company);

    List<Job> findByActiveTrue();

    List<Job> findByTitleContainingIgnoreCaseOrDescriptionContainingIgnoreCase(String title, String description);
}
