package com.tracker.controller;

import com.tracker.dto.*;
import com.tracker.model.User;
import com.tracker.model.UserSession;
import com.tracker.repository.UserRepository;
import com.tracker.repository.UserSessionRepository;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.Optional;
import java.util.UUID;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class AuthenticationController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private UserSessionRepository sessionRepository;

    @Autowired
    private BCryptPasswordEncoder passwordEncoder;

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody RegisterRequest request, HttpServletResponse response) {
        if (request.email() == null || request.email().trim().isEmpty()) {
            return ResponseEntity.badRequest().body("Email is required");
        }
        if (request.password() == null || request.password().length() < 6) {
            return ResponseEntity.badRequest().body("Password must be at least 6 characters");
        }
        if (userRepository.findByEmail(request.email().toLowerCase()).isPresent()) {
            return ResponseEntity.badRequest().body("Email already exists");
        }

        String userId = UUID.randomUUID().toString();
        User user = new User();
        user.setId(userId);
        user.setName(request.name());
        user.setEmail(request.email().toLowerCase().trim());
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setLastLogin(LocalDateTime.now());

        userRepository.save(user);

        // Create Session
        String token = UUID.randomUUID().toString();
        UserSession session = new UserSession();
        session.setToken(token);
        session.setUserId(userId);
        session.setExpiresAt(LocalDateTime.now().plusDays(30));

        sessionRepository.save(session);

        // Set HttpOnly Secure Cookie
        Cookie cookie = new Cookie("session_token", token);
        cookie.setHttpOnly(true);
        cookie.setSecure(true);
        cookie.setPath("/");
        cookie.setMaxAge(30 * 24 * 60 * 60);
        response.addCookie(cookie);

        return ResponseEntity.ok(new LoginResponse(userId, user.getName()));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request, HttpServletResponse response) {
        if (request.email() == null || request.password() == null) {
            return ResponseEntity.badRequest().body("Email and password are required");
        }

        Optional<User> userOpt = userRepository.findByEmail(request.email().toLowerCase().trim());
        if (userOpt.isEmpty() || !passwordEncoder.matches(request.password(), userOpt.get().getPasswordHash())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid email or password");
        }

        User user = userOpt.get();
        user.setLastLogin(LocalDateTime.now());
        userRepository.save(user);

        // Create Session
        String token = UUID.randomUUID().toString();
        UserSession session = new UserSession();
        session.setToken(token);
        session.setUserId(user.getId());
        session.setExpiresAt(LocalDateTime.now().plusDays(30));

        sessionRepository.save(session);

        // Set HttpOnly Secure Cookie
        Cookie cookie = new Cookie("session_token", token);
        cookie.setHttpOnly(true);
        cookie.setSecure(true);
        cookie.setPath("/");
        cookie.setMaxAge(30 * 24 * 60 * 60);
        response.addCookie(cookie);

        return ResponseEntity.ok(new LoginResponse(user.getId(), user.getName()));
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout(HttpServletRequest request, HttpServletResponse response) {
        if (request.getCookies() != null) {
            for (Cookie cookie : request.getCookies()) {
                if ("session_token".equals(cookie.getName())) {
                    String token = cookie.getValue();
                    sessionRepository.deleteById(token);
                    break;
                }
            }
        }

        // Clear Cookie
        Cookie cookie = new Cookie("session_token", null);
        cookie.setHttpOnly(true);
        cookie.setSecure(true);
        cookie.setPath("/");
        cookie.setMaxAge(0);
        response.addCookie(cookie);

        return ResponseEntity.ok().build();
    }

    @GetMapping("/me")
    public ResponseEntity<?> me(HttpServletRequest request) {
        String userId = (String) request.getAttribute("userId");
        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Unauthorized");
        }

        Optional<User> userOpt = userRepository.findById(userId);
        if (userOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("User not found");
        }

        User user = userOpt.get();
        return ResponseEntity.ok(new UserMeResponse(user.getId(), user.getName()));
    }
}
