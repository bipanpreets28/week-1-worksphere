package com.worksphere.api.controller;

import com.worksphere.api.dto.CreateUserRequest;
import com.worksphere.api.dto.UpdatePasswordRequest;
import com.worksphere.api.dto.UpdateUserRoleRequest;
import com.worksphere.api.model.User;
import com.worksphere.api.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

/**
 * REST endpoints for listing, adding, removing, and managing user roles and passwords.
 */
@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "*")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping
    public ResponseEntity<List<User>> getUsers() {
        return ResponseEntity.ok(userService.getAllUsers());
    }

    @PostMapping
    public ResponseEntity<?> addUser(
            @RequestHeader(value = "X-User-Role", required = false) String requesterRole,
            @Valid @RequestBody CreateUserRequest request
    ) {
        if (requesterRole == null || !"ADMIN".equalsIgnoreCase(requesterRole.trim())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("status", 403, "error", "Forbidden", "message", "Only an Admin can add new team members."));
        }
        User created = userService.createUser(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PatchMapping("/{id}/role")
    public ResponseEntity<?> updateRole(
            @PathVariable Long id,
            @RequestHeader(value = "X-User-Role", required = false) String requesterRole,
            @Valid @RequestBody UpdateUserRoleRequest request
    ) {
        if (requesterRole == null || !"ADMIN".equalsIgnoreCase(requesterRole.trim())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("status", 403, "error", "Forbidden", "message", "Only an Admin can change user roles."));
        }
        User updated = userService.updateUserRole(id, request.getRole());
        return ResponseEntity.ok(updated);
    }

    @PatchMapping("/{id}/password")
    public ResponseEntity<?> resetPassword(
            @PathVariable Long id,
            @RequestHeader(value = "X-User-Role", required = false) String requesterRole,
            @Valid @RequestBody UpdatePasswordRequest request
    ) {
        if (requesterRole == null || !"ADMIN".equalsIgnoreCase(requesterRole.trim())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("status", 403, "error", "Forbidden", "message", "Only an Admin can reset passwords."));
        }
        userService.updateUserPassword(id, request.getPassword());
        return ResponseEntity.ok(Map.of("status", 200, "message", "Password updated successfully."));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> removeUser(
            @PathVariable Long id,
            @RequestHeader(value = "X-User-Role", required = false) String requesterRole
    ) {
        if (requesterRole == null || !"ADMIN".equalsIgnoreCase(requesterRole.trim())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("status", 403, "error", "Forbidden", "message", "Only an Admin can remove team members."));
        }
        userService.deleteUser(id);
        return ResponseEntity.ok(Map.of("deletedUserId", id));
    }
}
