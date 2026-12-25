package com.worksphere.api.service;

import com.worksphere.api.dto.CreateTaskRequest;
import com.worksphere.api.model.DeletedTaskRecord;
import com.worksphere.api.model.Task;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;
import java.util.Set;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.atomic.AtomicLong;

/**
 * In-memory task service for WorkSphere REST APIs.
 */
@Service
public class TaskService {

    private static final Set<String> ALLOWED_STATUSES = Set.of("TO_DO", "IN_PROGRESS", "DONE");
    private static final Set<String> ALLOWED_PRIORITIES = Set.of("LOW", "MEDIUM", "HIGH");

    private final List<Task> tasks = new CopyOnWriteArrayList<>();
    private final AtomicLong idGenerator = new AtomicLong(0);
    private final HistoryService historyService;

    public TaskService(HistoryService historyService) {
        this.historyService = historyService;
        seedInitialTasks();
    }

    private void seedInitialTasks() {
        tasks.add(new Task(
                idGenerator.incrementAndGet(),
                "Design login page",
                "Build responsive login screen with role-aware access.",
                "TO_DO",
                "HIGH",
                "Rohan Verma",
                "WorkSphere UI",
                Instant.now()
        ));
        tasks.add(new Task(
                idGenerator.incrementAndGet(),
                "Write API specs",
                "Document GET, POST, and PATCH /api/tasks contracts.",
                "TO_DO",
                "MEDIUM",
                "Sneha Kapoor",
                "Core Backend API",
                Instant.now()
        ));
        tasks.add(new Task(
                idGenerator.incrementAndGet(),
                "Task API",
                "Implement Spring Boot task endpoints with proper status codes.",
                "IN_PROGRESS",
                "HIGH",
                "Sneha Kapoor",
                "Core Backend API",
                Instant.now()
        ));
        tasks.add(new Task(
                idGenerator.incrementAndGet(),
                "Role access rules",
                "Enforce Admin-only role changes and Manager task assignment.",
                "IN_PROGRESS",
                "MEDIUM",
                "Kabir Nair",
                "Enterprise Security",
                Instant.now()
        ));
        tasks.add(new Task(
                idGenerator.incrementAndGet(),
                "Database design",
                "Create ER diagram covering users, roles, teams, projects, and tasks.",
                "DONE",
                "MEDIUM",
                "Aarav Mehta",
                "Database Architecture",
                Instant.now()
        ));
        tasks.add(new Task(
                idGenerator.incrementAndGet(),
                "GitHub setup",
                "Initialize repository with README, .gitignore, and structured commits.",
                "DONE",
                "LOW",
                "Rohan Verma",
                "WorkSphere UI",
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
                request.getProject() == null || request.getProject().isBlank()
                        ? "WorkSphere UI"
                        : request.getProject().trim(),
                Instant.now()
        );
        tasks.add(task);
        return task;
    }

    public Task updateTaskStatus(Long id, String rawStatus) {
        String normalizedStatus = normalizeEnumValue(rawStatus, null, ALLOWED_STATUSES, "status");
        if (normalizedStatus == null) {
            throw new IllegalArgumentException("Status is required");
        }
        Task target = tasks.stream()
                .filter(t -> t.getId().equals(id))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("Task not found with id: " + id));
        target.setStatus(normalizedStatus);
        return target;
    }

    public DeletedTaskRecord deleteTask(Long id, String deletedBy) {
        Task target = tasks.stream()
                .filter(t -> t.getId().equals(id))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("Task not found with id: " + id));
        tasks.remove(target);
        return historyService.recordDeletedTask(target, deletedBy);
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
