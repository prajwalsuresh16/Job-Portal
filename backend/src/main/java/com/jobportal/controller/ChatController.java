package com.jobportal.controller;

import com.jobportal.model.ChatMessage;
import com.jobportal.model.User;
import com.jobportal.repository.ChatMessageRepository;
import com.jobportal.repository.UserRepository;
import com.jobportal.security.UserDetailsImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;

import java.util.List;

@RestController
@RequestMapping("/api/chat")
public class ChatController {

        @Autowired
        private ChatMessageRepository chatMessageRepository;

        @Autowired
        private UserRepository userRepository;

        @Autowired
        private SimpMessagingTemplate messagingTemplate;

        @GetMapping("/history/{otherUserId}")
        public ResponseEntity<List<ChatMessage>> getChatHistory(@PathVariable Long otherUserId) {
                UserDetailsImpl userDetails = (UserDetailsImpl) SecurityContextHolder.getContext().getAuthentication()
                                .getPrincipal();
                User currentUser = userRepository.findById(userDetails.getId())
                                .orElseThrow(() -> new RuntimeException("Error: User not found"));
                User otherUser = userRepository.findById(otherUserId)
                                .orElseThrow(() -> new RuntimeException("Error: User not found"));

                List<ChatMessage> history = chatMessageRepository.findChatHistory(currentUser, otherUser);
                return ResponseEntity.ok(history);
        }

        @PostMapping("/send")
        public ResponseEntity<?> sendMessage(@RequestParam Long receiverId, @RequestBody String content) {
                UserDetailsImpl userDetails = (UserDetailsImpl) SecurityContextHolder.getContext().getAuthentication()
                                .getPrincipal();
                User sender = userRepository.findById(userDetails.getId())
                                .orElseThrow(() -> new RuntimeException("Error: User not found"));
                User receiver = userRepository.findById(receiverId)
                                .orElseThrow(() -> new RuntimeException("Error: User not found"));

                ChatMessage message = new ChatMessage(sender, receiver, content);
                chatMessageRepository.save(message);

                // Push to receiver via WebSocket
                messagingTemplate.convertAndSendToUser(
                                String.valueOf(receiverId),
                                "/queue/messages",
                                message);

                return ResponseEntity.ok(message);
        }

        @GetMapping("/unread")
        public ResponseEntity<List<ChatMessage>> getUnreadMessages() {
                UserDetailsImpl userDetails = (UserDetailsImpl) SecurityContextHolder.getContext().getAuthentication()
                                .getPrincipal();
                User currentUser = userRepository.findById(userDetails.getId())
                                .orElseThrow(() -> new RuntimeException("Error: User not found"));

                List<ChatMessage> unread = chatMessageRepository.findByReceiverAndIsReadFalse(currentUser);
                return ResponseEntity.ok(unread);
        }

        @GetMapping("/unread/count")
        public ResponseEntity<Long> getUnreadCount() {
                UserDetailsImpl userDetails = (UserDetailsImpl) SecurityContextHolder.getContext().getAuthentication()
                                .getPrincipal();
                User currentUser = userRepository.findById(userDetails.getId())
                                .orElseThrow(() -> new RuntimeException("Error: User not found"));

                long count = chatMessageRepository.countByReceiverAndIsReadFalse(currentUser);
                return ResponseEntity.ok(count);
        }

        @PatchMapping("/read/{messageId}")
        public ResponseEntity<?> markAsRead(@PathVariable Long messageId) {
                ChatMessage message = chatMessageRepository.findById(messageId)
                                .orElseThrow(() -> new RuntimeException("Error: Message not found"));
                message.setRead(true);
                chatMessageRepository.save(message);
                return ResponseEntity.ok("Message marked as read");
        }
}
