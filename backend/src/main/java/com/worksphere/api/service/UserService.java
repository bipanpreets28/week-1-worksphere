package com.worksphere.api.service;

import com.worksphere.api.model.User;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Set;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.atomic.AtomicLong;

/**
 * In-memory user directory and role management service.
 */
@Service
public class UserService {

    private static final Set<String> ALLOWED_ROLES = Set.of("ADMIN", "MANAGER", "EMPLOYEE");

    private final List<User> users = new CopyOnWriteArrayList<>();
    private final AtomicLong idGenerator = new AtomicLong(0);

    public UserService() {
        users.add(new User(idGenerator.incrementAndGet(), "Aarav Mehta", "admin@worksphere.io", "ADMIN", "Platform Ops"));
        users.add(new User(idGenerator.incrementAndGet(), "Priya Sharma", "manager@worksphere.io", "MANAGER", "Engineering"));
        users.add(new User(idGenerator.incrementAndGet(), "Rohan Verma", "rohan@worksphere.io", "EMPLOYEE", "Frontend"));
        users.add(new User(idGenerator.incrementAndGet(), "Sneha Kapoor", "sneha@worksphere.io", "EMPLOYEE", "Backend"));
        users.add(new User(idGenerator.incrementAndGet(), "Kabir Nair", "kabir@worksphere.io", "EMPLOYEE", "QA & DevOps"));
    }

    public List<User> getAllUsers() {
        return List.copyOf(users);
    }

    public User updateUserRole(Long userId, String rawRole) {
        if (rawRole == null || rawRole.isBlank()) {
            throw new IllegalArgumentException("Role is required");
        }
        String normalizedRole = rawRole.trim().toUpperCase();
        if (!ALLOWED_ROLES.contains(normalizedRole)) {
            throw new IllegalArgumentException("Invalid role '" + rawRole + "'. Allowed values: " + ALLOWED_ROLES);
        }

        User target = users.stream()
                .filter(u -> u.getId().equals(userId))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("User not found with id: " + userId));

        target.setRole(normalizedRole);
        return target;
    }

    public void deleteUser(Long userId) {
        User target = users.stream()
                .filter(u -> u.getId().equals(userId))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("User not found with id: " + userId));
        users.remove(target);
    }
}
