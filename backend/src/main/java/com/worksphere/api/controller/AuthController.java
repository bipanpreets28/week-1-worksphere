package com.worksphere.api.controller;

import com.worksphere.api.dto.ChangeOwnPasswordRequest;
import com.worksphere.api.dto.LoginRequest;
import com.worksphere.api.model.User;
import com.worksphere.api.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;
import java.util.Optional;

/**
 * REST endpoints for authenticating workspace users and updating own password.
 */
@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    private final UserService userService;

    public AuthController(UserService userService) {
        this.userService = userService;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest request) {
        Optional<User> matched = userService.authenticate(request.getEmail(), request.getPassword());
        if (matched.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("status", 401, "error", "Unauthorized", "message", "Invalid email or password."));
        }
        return ResponseEntity.ok(matched.get());
    }

    @PatchMapping("/password")
    public ResponseEntity<?> changeOwnPassword(@Valid @RequestBody ChangeOwnPasswordRequest request) {
        Optional<User> matched = userService.authenticate(request.getEmail(), request.getCurrentPassword());
        if (matched.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("status", 401, "error", "Unauthorized", "message", "Current password is incorrect."));
        }
        userService.updateUserPassword(matched.get().getId(), request.getNewPassword());
        return ResponseEntity.ok(Map.of("status", 200, "message", "Your password has been updated."));
    }
}
