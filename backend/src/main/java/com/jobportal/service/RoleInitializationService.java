package com.jobportal.service;

import com.jobportal.model.AppRole;
import com.jobportal.model.Role;
import com.jobportal.repository.RoleRepository;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class RoleInitializationService {
    @Autowired
    private RoleRepository roleRepository;

    @PostConstruct
    public void initRoles() {
        if (roleRepository.findByName(AppRole.ROLE_JOB_SEEKER).isEmpty()) {
            roleRepository.save(new Role(AppRole.ROLE_JOB_SEEKER));
        }
        if (roleRepository.findByName(AppRole.ROLE_RECRUITER).isEmpty()) {
            roleRepository.save(new Role(AppRole.ROLE_RECRUITER));
        }
        if (roleRepository.findByName(AppRole.ROLE_ADMIN).isEmpty()) {
            roleRepository.save(new Role(AppRole.ROLE_ADMIN));
        }
    }
}
