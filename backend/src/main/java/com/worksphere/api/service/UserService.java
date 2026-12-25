package com.worksphere.api.service;

import com.worksphere.api.dto.CreateUserRequest;
import com.worksphere.api.model.User;
import com.worksphere.api.repository.UserRepository;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.Set;

/**
 * PostgreSQL-backed user directory, authentication, and password/role management service.
 */
@Service
public class UserService {

    private static final Set<String> ALLOWED_ROLES = Set.of("ADMIN", "MANAGER", "EMPLOYEE");

    private final UserRepository userRepository;
    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public List<User> getAllUsers() {
        return userRepository.findAllByOrderByIdAsc();
    }

    public Optional<User> authenticate(String email, String rawPassword) {
        if (email == null || rawPassword == null) {
            return Optional.empty();
        }
        return userRepository.findByEmailIgnoreCase(email.trim())
                .filter(user -> user.getPasswordHash() != null
                        && passwordEncoder.matches(rawPassword, user.getPasswordHash()));
    }

    public String hashPassword(String rawPassword) {
        return passwordEncoder.encode(rawPassword);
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

        String hashed = passwordEncoder.encode(request.getPassword());
        User user = new User(null, request.getFullName().trim(), normalizedEmail, normalizedRole, team, hashed);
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

        if ("ADMIN".equalsIgnoreCase(target.getRole())
                && !"ADMIN".equals(normalizedRole)
                && userRepository.countByRoleIgnoreCase("ADMIN") <= 1) {
            throw new IllegalArgumentException("Cannot change the last Admin's role. Assign another Admin first.");
        }

        target.setRole(normalizedRole);
        return userRepository.save(target);
    }

    public User updateUserPassword(Long userId, String newRawPassword) {
        if (newRawPassword == null || newRawPassword.length() < 6) {
            throw new IllegalArgumentException("Password must be at least 6 characters.");
        }
        User target = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found with id: " + userId));
        target.setPasswordHash(passwordEncoder.encode(newRawPassword));
        return userRepository.save(target);
    }

    public void deleteUser(Long userId) {
        User target = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found with id: " + userId));
        if ("ADMIN".equalsIgnoreCase(target.getRole()) && userRepository.countByRoleIgnoreCase("ADMIN") <= 1) {
            throw new IllegalArgumentException("Cannot remove the last Admin.");
        }
        userRepository.delete(target);
    }
}
