package com.jobportal;

import com.jobportal.model.AppRole;
import com.jobportal.model.ChatMessage;
import com.jobportal.model.Role;
import com.jobportal.model.User;
import com.jobportal.repository.ChatMessageRepository;
import com.jobportal.repository.RoleRepository;
import com.jobportal.repository.UserRepository;
import com.jobportal.security.UserDetailsImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.boot.test.mock.mockito.MockBean;
import com.jobportal.service.EmailService;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.Set;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class ChatIntegrationTests {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private EmailService emailService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private ChatMessageRepository chatMessageRepository;

    private User sender;
    private User receiver;

    @BeforeEach
    void setUp() {
        Role seekerRole = roleRepository.findByName(AppRole.ROLE_JOB_SEEKER)
                .orElseGet(() -> roleRepository.save(new Role(AppRole.ROLE_JOB_SEEKER)));

        Set<Role> roles = new HashSet<>();
        roles.add(seekerRole);

        sender = new User("sender", "sender@example.com", "password");
        sender.setRoles(roles);
        sender = userRepository.save(sender);

        receiver = new User("receiver", "receiver@example.com", "password");
        receiver.setRoles(roles);
        receiver = userRepository.save(receiver);
    }

    @Test
    void testSendMessage() throws Exception {
        // Mock the principal manually to match UserDetailsImpl
        UserDetailsImpl userDetails = UserDetailsImpl.build(sender);

        mockMvc.perform(post("/api/chat/send")
                .param("receiverId", receiver.getId().toString())
                .content("Hello integration test!")
                .contentType(MediaType.TEXT_PLAIN)
                .with(org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors
                        .user(userDetails)))
                .andExpect(status().isOk());

        assert (!chatMessageRepository.findByReceiver(receiver).isEmpty());
    }

    @Test
    void testGetUnreadCount() throws Exception {
        ChatMessage msg = new ChatMessage(sender, receiver, "Hi");
        chatMessageRepository.save(msg);

        UserDetailsImpl userDetails = UserDetailsImpl.build(receiver);

        mockMvc.perform(get("/api/chat/unread/count")
                .with(org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors
                        .user(userDetails)))
                .andExpect(status().isOk())
                .andExpect(content().string("1"));
    }
}
