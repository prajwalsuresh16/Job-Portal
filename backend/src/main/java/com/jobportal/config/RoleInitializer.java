package com.jobportal.config;

import com.jobportal.model.AppRole;
import com.jobportal.model.Role;
import com.jobportal.repository.RoleRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class RoleInitializer {

    @Bean
    public CommandLineRunner initializeRoles(RoleRepository roleRepository) {
        return args -> {
            for (AppRole appRole : AppRole.values()) {
                if (roleRepository.findByName(appRole).isEmpty()) {
                    Role role = new Role();
                    role.setName(appRole);
                    roleRepository.save(role);
                    System.out.println("Initialized Role: " + appRole);
                }
            }
        };
    }
}
