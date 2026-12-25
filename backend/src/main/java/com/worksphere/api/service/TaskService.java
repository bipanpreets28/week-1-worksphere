package com.worksphere.api.service;

import com.worksphere.api.dto.CreateTaskRequest;
import com.worksphere.api.model.DeletedTaskRecord;
import com.worksphere.api.model.Task;
import com.worksphere.api.repository.TaskRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Set;

/**
 * PostgreSQL-backed task service for WorkSphere REST APIs.
 */
@Service
public class TaskService {

    private static final Set<String> ALLOWED_STATUSES = Set.of("TO_DO", "IN_PROGRESS", "DONE");
    private static final Set<String> ALLOWED_PRIORITIES = Set.of("LOW", "MEDIUM", "HIGH");

    private final TaskRepository taskRepository;
    private final HistoryService historyService;

    public TaskService(TaskRepository taskRepository, HistoryService historyService) {
        this.taskRepository = taskRepository;
        this.historyService = historyService;
    }

    public List<Task> getAllTasks() {
        return taskRepository.findAllByOrderByIdAsc();
    }

    public Task createTask(CreateTaskRequest request) {
        String normalizedStatus = normalizeEnumValue(request.getStatus(), "TO_DO", ALLOWED_STATUSES, "status");
        String normalizedPriority = normalizeEnumValue(request.getPriority(), "MEDIUM", ALLOWED_PRIORITIES, "priority");

        Task task = new Task(
                null,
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
                request.getDueDate() == null || request.getDueDate().isBlank()
                        ? null
                        : request.getDueDate().trim(),
                Instant.now()
        );
        return taskRepository.save(task);
    }

    public Task updateTaskStatus(Long id, String rawStatus) {
        String normalizedStatus = normalizeEnumValue(rawStatus, null, ALLOWED_STATUSES, "status");
        if (normalizedStatus == null) {
            throw new IllegalArgumentException("Status is required");
        }
        Task target = taskRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Task not found with id: " + id));
        target.setStatus(normalizedStatus);
        return taskRepository.save(target);
    }

    @Transactional
    public DeletedTaskRecord deleteTask(Long id, String deletedBy) {
        Task target = taskRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Task not found with id: " + id));
        DeletedTaskRecord record = historyService.recordDeletedTask(target, deletedBy);
        taskRepository.delete(target);
        return record;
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
