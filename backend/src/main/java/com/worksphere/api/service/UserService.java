package com.worksphere.api.service;

import com.worksphere.api.dto.CreateUserRequest;
import com.worksphere.api.model.User;
import com.worksphere.api.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Set;

/**
 * PostgreSQL-backed user directory and role management service.
 */
@Service
public class UserService {

    private static final Set<String> ALLOWED_ROLES = Set.of("ADMIN", "MANAGER", "EMPLOYEE");

    private final UserRepository userRepository;

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public List<User> getAllUsers() {
        return userRepository.findAllByOrderByIdAsc();
    }

    public User createUser(CreateUserRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();
        if (userRepository.findByEmailIgnoreCase(normalizedEmail).isPresent()) {
            throw new IllegalArgumentException("A member with email '" + normalizedEmail + "' already exists.");
        }

        String rawRole = request.getRole();
        String normalizedRole = (rawRole == null || rawRole.isBlank())
                ? "EMPLOYEE"
                : rawRole.trim().toUpperCase();
        if (!ALLOWED_ROLES.contains(normalizedRole)) {
            throw new IllegalArgumentException("Invalid role '" + rawRole + "'. Allowed values: " + ALLOWED_ROLES);
        }

        String team = (request.getTeam() == null || request.getTeam().isBlank())
                ? "Engineering"
                : request.getTeam().trim();

        User user = new User(null, request.getFullName().trim(), normalizedEmail, normalizedRole, team);
        return userRepository.save(user);
    }

    public User updateUserRole(Long userId, String rawRole) {
        if (rawRole == null || rawRole.isBlank()) {
            throw new IllegalArgumentException("Role is required");
        }
        String normalizedRole = rawRole.trim().toUpperCase();
        if (!ALLOWED_ROLES.contains(normalizedRole)) {
            throw new IllegalArgumentException("Invalid role '" + rawRole + "'. Allowed values: " + ALLOWED_ROLES);
        }

        User target = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found with id: " + userId));

        target.setRole(normalizedRole);
        return userRepository.save(target);
    }

    public void deleteUser(Long userId) {
        User target = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found with id: " + userId));
        userRepository.delete(target);
    }
}
