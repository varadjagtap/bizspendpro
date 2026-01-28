package com.bizspend.backend.controller;

import com.bizspend.backend.dto.LoginRequest;
import com.bizspend.backend.model.User;
import com.bizspend.backend.repository.UserRepository;
import com.bizspend.backend.security.JwtUtil;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    private final UserRepository userRepository;
    private final JwtUtil jwtUtil;
    private final BCryptPasswordEncoder encoder;

    public AuthController(UserRepository userRepository, JwtUtil jwtUtil, BCryptPasswordEncoder encoder) {
        this.userRepository = userRepository;
        this.jwtUtil = jwtUtil;
        this.encoder = encoder;
    }

    @PostMapping("/login")
    public Object login(@RequestBody LoginRequest loginRequest) {
        Optional<User> userOptional = userRepository.findByEmail(loginRequest.getEmail());

        if (userOptional.isEmpty()) {
            return "Invalid email or password";
        }

        User user = userOptional.get();

        if (!encoder.matches(loginRequest.getPassword(), user.getPasswordHash())) {
            return "Invalid email or password";
        }

        // Generate JWT token
        String token = jwtUtil.generateToken(user.getEmail(), user.getRole());

        // Build response JSON
        HashMap<String, Object> response = new HashMap<>();
        response.put("token", token);
        response.put("role", user.getRole());
        response.put("userId", user.getId());   // ✅ ADDED USER ID HERE

        return response;
    }

    @PostMapping("/reset-password")
    public Object resetPassword(@RequestBody HashMap<String, String> body) {

        String email = body.get("email");
        String newPassword = body.get("newPassword");

        var userOpt = userRepository.findByEmail(email);

        if (userOpt.isEmpty()) {
            return "User not found";
        }

        User user = userOpt.get();

        // Encrypt new password
        user.setPasswordHash(encoder.encode(newPassword));
        userRepository.save(user);

        return "Password reset successful";
    }

}
