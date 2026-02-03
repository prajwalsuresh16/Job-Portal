package com.jobportal.repository;

import com.jobportal.model.Application;
import com.jobportal.model.Job;
import com.jobportal.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ApplicationRepository extends JpaRepository<Application, Long> {
    List<Application> findByCandidate(User candidate);

    List<Application> findByJob(Job job);

    List<Application> findByJob_Company_Recruiter(User recruiter);

    long countByJob(Job job);
}
