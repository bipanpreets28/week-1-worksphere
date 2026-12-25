package com.worksphere.api.service;

import com.worksphere.api.model.DeletedProjectRecord;
import com.worksphere.api.model.Project;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Set;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.atomic.AtomicLong;

/**
 * In-memory project service for WorkSphere.
 */
@Service
public class ProjectService {

    private static final Set<String> ALLOWED_STATUSES = Set.of("ACTIVE", "PLANNED", "COMPLETED");

    private final List<Project> projects = new CopyOnWriteArrayList<>();
    private final AtomicLong idGenerator = new AtomicLong(0);
    private final HistoryService historyService;

    public ProjectService(HistoryService historyService) {
        this.historyService = historyService;
        projects.add(new Project(idGenerator.incrementAndGet(), "WorkSphere UI", "Responsive React frontend and Kanban workflow.", "ACTIVE", "Priya Sharma", "Frontend"));
        projects.add(new Project(idGenerator.incrementAndGet(), "Core Backend API", "Spring Boot REST endpoints for tasks, users, and projects.", "ACTIVE", "Priya Sharma", "Backend"));
        projects.add(new Project(idGenerator.incrementAndGet(), "Enterprise Security", "Role-based access control for Admin, Manager, and Employee.", "PLANNED", "Aarav Mehta", "Platform Ops"));
        projects.add(new Project(idGenerator.incrementAndGet(), "Database Architecture", "Relational schema and ER diagrams for core entities.", "COMPLETED", "Aarav Mehta", "Architecture"));
    }

    public List<Project> getAllProjects() {
        return List.copyOf(projects);
    }

    public Project createProject(Project request) {
        if (request.getName() == null || request.getName().isBlank()) {
            throw new IllegalArgumentException("Project name is required");
        }
        Project created = new Project(
                idGenerator.incrementAndGet(),
                request.getName().trim(),
                request.getDescription() == null ? "" : request.getDescription().trim(),
                request.getStatus() == null || request.getStatus().isBlank() ? "ACTIVE" : request.getStatus().trim().toUpperCase(),
                request.getLead() == null || request.getLead().isBlank() ? "Priya Sharma" : request.getLead().trim(),
                request.getTeam() == null || request.getTeam().isBlank() ? "Engineering" : request.getTeam().trim()
        );
        projects.add(created);
        return created;
    }

    public Project updateProjectStatus(Long id, String rawStatus) {
        if (rawStatus == null || rawStatus.isBlank()) {
            throw new IllegalArgumentException("Project status is required");
        }
        String normalized = rawStatus.trim().toUpperCase();
        if (!ALLOWED_STATUSES.contains(normalized)) {
            throw new IllegalArgumentException("Invalid project status '" + rawStatus + "'");
        }
        Project target = findById(id);
        target.setStatus(normalized);
        return target;
    }

    public Project findById(Long id) {
        return projects.stream()
                .filter(p -> p.getId().equals(id))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("Project not found with id: " + id));
    }

    public DeletedProjectRecord deleteProject(Long id, String deletedBy) {
        Project target = findById(id);
        projects.remove(target);
        return historyService.recordDeletedProject(target, deletedBy);
    }
}
