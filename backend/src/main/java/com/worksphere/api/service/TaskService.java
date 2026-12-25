package com.worksphere.api.service;

import com.worksphere.api.dto.CreateTaskRequest;
import com.worksphere.api.model.Task;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;
import java.util.Set;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.atomic.AtomicLong;

/**
 * In-memory task service for Week 1 REST API deliverables.
 */
@Service
public class TaskService {

    private static final Set<String> ALLOWED_STATUSES = Set.of("TO_DO", "IN_PROGRESS", "DONE");
    private static final Set<String> ALLOWED_PRIORITIES = Set.of("LOW", "MEDIUM", "HIGH");

    private final List<Task> tasks = new CopyOnWriteArrayList<>();
    private final AtomicLong idGenerator = new AtomicLong(0);

    public TaskService() {
        seedInitialTasks();
    }

    private void seedInitialTasks() {
        tasks.add(new Task(
                idGenerator.incrementAndGet(),
                "Design login page",
                "Build responsive login screen with role selection for Admin, Manager, and Employee.",
                "TO_DO",
                "HIGH",
                "Rohan Verma",
                Instant.now()
        ));
        tasks.add(new Task(
                idGenerator.incrementAndGet(),
                "Task API",
                "Implement Spring Boot GET and POST /api/tasks endpoints with status codes.",
                "IN_PROGRESS",
                "HIGH",
                "Priya Sharma",
                Instant.now()
        ));
        tasks.add(new Task(
                idGenerator.incrementAndGet(),
                "Database design",
                "Create ER diagram covering users, roles, teams, projects, and tasks.",
                "DONE",
                "MEDIUM",
                "Aarav Mehta",
                Instant.now()
        ));
    }

    public List<Task> getAllTasks() {
        return List.copyOf(tasks);
    }

    public Task createTask(CreateTaskRequest request) {
        String normalizedStatus = normalizeEnumValue(request.getStatus(), "TO_DO", ALLOWED_STATUSES, "status");
        String normalizedPriority = normalizeEnumValue(request.getPriority(), "MEDIUM", ALLOWED_PRIORITIES, "priority");

        Task task = new Task(
                idGenerator.incrementAndGet(),
                request.getTitle().trim(),
                request.getDescription() == null ? "" : request.getDescription().trim(),
                normalizedStatus,
                normalizedPriority,
                request.getAssignee() == null || request.getAssignee().isBlank()
                        ? "Unassigned"
                        : request.getAssignee().trim(),
                Instant.now()
        );
        tasks.add(task);
        return task;
    }

    private String normalizeEnumValue(String rawValue, String defaultValue, Set<String> allowed, String fieldName) {
        if (rawValue == null || rawValue.isBlank()) {
            return defaultValue;
        }
        String normalized = rawValue.trim().toUpperCase().replace(' ', '_');
        if (!allowed.contains(normalized)) {
            throw new IllegalArgumentException(
                    "Invalid " + fieldName + " '" + rawValue + "'. Allowed values: " + allowed
            );
        }
        return normalized;
    }
}
