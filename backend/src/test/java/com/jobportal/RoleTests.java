package com.jobportal;

import com.jobportal.model.AppRole;
import com.jobportal.model.Role;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class RoleTests {

    @Test
    void testRoleEnumMapping() {
        Role role = new Role(AppRole.ROLE_ADMIN);
        assertEquals(AppRole.ROLE_ADMIN, role.getName());
        assertEquals("ROLE_ADMIN", role.getName().name());
    }

    @Test
    void testAppRoleValues() {
        assertEquals("ROLE_ADMIN", AppRole.ROLE_ADMIN.name());
        assertEquals("ROLE_RECRUITER", AppRole.ROLE_RECRUITER.name());
        assertEquals("ROLE_JOB_SEEKER", AppRole.ROLE_JOB_SEEKER.name());
    }
}
