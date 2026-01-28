package com.bizspend.backend.controller;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import com.bizspend.backend.model.User;
import com.bizspend.backend.repository.UserRepository;

import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.HashMap;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "*")
public class UserController {

    private final UserRepository userRepository;
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

    public UserController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    // CREATE USER (Already exists)
    @PostMapping
    public User createUser(@RequestBody User user) {
        user.setPasswordHash(encoder.encode(user.getPasswordHash()));
        return userRepository.save(user);
    }

    @GetMapping
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    // ⭐ NEW → Change Password API
    @PostMapping("/change-password")
    public Map<String, String> changePassword(@RequestBody Map<String, String> body) {

        Long userId = Long.parseLong(body.get("userId"));
        String oldPassword = body.get("oldPassword");
        String newPassword = body.get("newPassword");

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Map<String, String> response = new HashMap<>();

        // Validate old password
        if (!encoder.matches(oldPassword, user.getPasswordHash())) {
            response.put("message", "Incorrect old password");
            return response;
        }

        // Save new password
        user.setPasswordHash(encoder.encode(newPassword));
        userRepository.save(user);

        response.put("message", "Password updated successfully");
        return response;
    }
}
