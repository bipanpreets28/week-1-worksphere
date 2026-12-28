package com.worksphere.api.controller;

import com.worksphere.api.dto.ApprovalDecisionRequest;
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
 * REST endpoints for listing, adding, approving, removing, and managing users.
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
        boolean isAdmin = requesterRole != null && "ADMIN".equalsIgnoreCase(requesterRole.trim());
        boolean isManager = requesterRole != null && "MANAGER".equalsIgnoreCase(requesterRole.trim());

        if (!isAdmin && !isManager) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("status", 403, "error", "Forbidden", "message", "Only an Admin or Manager can add team members."));
        }

        String requestedRole = (request.getRole() == null || request.getRole().isBlank())
                ? "EMPLOYEE"
                : request.getRole().trim().toUpperCase();

        if (isManager && !"EMPLOYEE".equals(requestedRole)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("status", 403, "error", "Forbidden", "message", "Managers can only add Employees. Only an Admin can assign Manager or Admin roles."));
        }

        User created = userService.createUser(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PatchMapping("/{id}/approval")
    public ResponseEntity<?> decideApproval(
            @PathVariable Long id,
            @RequestHeader(value = "X-User-Role", required = false) String requesterRole,
            @Valid @RequestBody ApprovalDecisionRequest request
    ) {
        boolean isAdmin = requesterRole != null && "ADMIN".equalsIgnoreCase(requesterRole.trim());
        boolean isManager = requesterRole != null && "MANAGER".equalsIgnoreCase(requesterRole.trim());
        if (!isAdmin && !isManager) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("status", 403, "error", "Forbidden", "message", "Only a Manager or Admin can approve or reject signup requests."));
        }
        User updated = userService.updateApprovalStatus(id, request.getStatus());
        return ResponseEntity.ok(updated);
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
        boolean isAdmin = requesterRole != null && "ADMIN".equalsIgnoreCase(requesterRole.trim());
        boolean isManager = requesterRole != null && "MANAGER".equalsIgnoreCase(requesterRole.trim());
        if (!isAdmin && !isManager) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("status", 403, "error", "Forbidden", "message", "Only an Admin or Manager can remove team members."));
        }

        User target = userService.findById(id);
        if (isManager && !"EMPLOYEE".equalsIgnoreCase(target.getRole())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("status", 403, "error", "Forbidden", "message", "Managers can only remove Employees."));
        }

        userService.deleteUser(id);
        return ResponseEntity.ok(Map.of("deletedUserId", id));
    }
}
