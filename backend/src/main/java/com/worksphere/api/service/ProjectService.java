package com.worksphere.api.service;

import com.worksphere.api.model.DeletedProjectRecord;
import com.worksphere.api.model.Project;
import com.worksphere.api.repository.ProjectRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;

/**
 * PostgreSQL-backed project service for WorkSphere.
 */
@Service
public class ProjectService {

    private static final Set<String> ALLOWED_STATUSES = Set.of("ACTIVE", "PLANNED", "COMPLETED");

    private final ProjectRepository projectRepository;
    private final HistoryService historyService;

    public ProjectService(ProjectRepository projectRepository, HistoryService historyService) {
        this.projectRepository = projectRepository;
        this.historyService = historyService;
    }

    public List<Project> getAllProjects() {
        return projectRepository.findAllByOrderByIdAsc();
    }

    public Project createProject(Project request) {
        if (request.getName() == null || request.getName().isBlank()) {
            throw new IllegalArgumentException("Project name is required");
        }
        Project created = new Project(
                null,
                request.getName().trim(),
                request.getDescription() == null ? "" : request.getDescription().trim(),
                request.getStatus() == null || request.getStatus().isBlank() ? "ACTIVE" : request.getStatus().trim().toUpperCase(),
                request.getLead() == null || request.getLead().isBlank() ? "Priya Sharma" : request.getLead().trim(),
                request.getTeam() == null || request.getTeam().isBlank() ? "Engineering" : request.getTeam().trim()
        );
        return projectRepository.save(created);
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
        return projectRepository.save(target);
    }

    public Project findById(Long id) {
        return projectRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Project not found with id: " + id));
    }

    @Transactional
    public DeletedProjectRecord deleteProject(Long id, String deletedBy) {
        Project target = findById(id);
        DeletedProjectRecord record = historyService.recordDeletedProject(target, deletedBy);
        projectRepository.delete(target);
        return record;
    }
}
