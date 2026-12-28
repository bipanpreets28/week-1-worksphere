package com.worksphere.api.service;

import com.worksphere.api.dto.CreateUserRequest;
import com.worksphere.api.dto.RegisterRequest;
import com.worksphere.api.model.User;
import com.worksphere.api.repository.UserRepository;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.Set;

/**
 * PostgreSQL-backed user directory, authentication, approval, and role management service.
 */
@Service
public class UserService {

    public static final String REQUIRED_EMAIL_DOMAIN = "@worksphere.io";
    private static final Set<String> ALLOWED_ROLES = Set.of("ADMIN", "MANAGER", "EMPLOYEE");
    private static final Set<String> ALLOWED_APPROVAL_STATUSES = Set.of("APPROVED", "REJECTED");

    private final UserRepository userRepository;
    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public boolean isWorkspaceEmail(String rawEmail) {
        if (rawEmail == null) {
            return false;
        }
        String normalized = rawEmail.trim().toLowerCase();
        int atIndex = normalized.indexOf('@');
        return atIndex > 0
                && !normalized.contains(" ")
                && normalized.endsWith(REQUIRED_EMAIL_DOMAIN)
                && normalized.indexOf('@', atIndex + 1) == -1
                && atIndex == normalized.length() - REQUIRED_EMAIL_DOMAIN.length();
    }

    public String normalizeAndValidateWorkspaceEmail(String rawEmail) {
        if (!isWorkspaceEmail(rawEmail)) {
            throw new IllegalArgumentException(
                    "Only @worksphere.io email addresses are allowed (e.g. yourname@worksphere.io)."
            );
        }
        return rawEmail.trim().toLowerCase();
    }

    public List<User> getAllUsers() {
        return userRepository.findAllByOrderByIdAsc();
    }

    public User findById(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found with id: " + userId));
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

    public User registerPendingUser(RegisterRequest request) {
        String normalizedEmail = normalizeAndValidateWorkspaceEmail(request.getEmail());
        if (userRepository.findByEmailIgnoreCase(normalizedEmail).isPresent()) {
            throw new IllegalArgumentException("An account or request with email '" + normalizedEmail + "' already exists.");
        }

        String team = (request.getTeam() == null || request.getTeam().isBlank())
                ? "Engineering"
                : request.getTeam().trim();

        String hashed = passwordEncoder.encode(request.getPassword());
        User pendingUser = new User(
                null,
                request.getFullName().trim(),
                normalizedEmail,
                "EMPLOYEE",
                team,
                "PENDING",
                hashed
        );
        return userRepository.save(pendingUser);
    }

    public User createUser(CreateUserRequest request) {
        String normalizedEmail = normalizeAndValidateWorkspaceEmail(request.getEmail());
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
        User user = new User(null, request.getFullName().trim(), normalizedEmail, normalizedRole, team, "APPROVED", hashed);
        return userRepository.save(user);
    }

    public User updateApprovalStatus(Long userId, String rawStatus) {
        if (rawStatus == null || rawStatus.isBlank()) {
            throw new IllegalArgumentException("Approval decision is required.");
        }
        String normalized = rawStatus.trim().toUpperCase();
        if (!ALLOWED_APPROVAL_STATUSES.contains(normalized)) {
            throw new IllegalArgumentException("Invalid status '" + rawStatus + "'. Allowed values: " + ALLOWED_APPROVAL_STATUSES);
        }
        User target = findById(userId);
        target.setAccountStatus(normalized);
        return userRepository.save(target);
    }

    public User updateUserRole(Long userId, String rawRole) {
        if (rawRole == null || rawRole.isBlank()) {
            throw new IllegalArgumentException("Role is required");
        }
        String normalizedRole = rawRole.trim().toUpperCase();
        if (!ALLOWED_ROLES.contains(normalizedRole)) {
            throw new IllegalArgumentException("Invalid role '" + rawRole + "'. Allowed values: " + ALLOWED_ROLES);
        }

        User target = findById(userId);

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
        User target = findById(userId);
        target.setPasswordHash(passwordEncoder.encode(newRawPassword));
        return userRepository.save(target);
    }

    public void deleteUser(Long userId) {
        User target = findById(userId);
        if ("ADMIN".equalsIgnoreCase(target.getRole()) && userRepository.countByRoleIgnoreCase("ADMIN") <= 1) {
            throw new IllegalArgumentException("Cannot remove the last Admin.");
        }
        userRepository.delete(target);
    }
}
