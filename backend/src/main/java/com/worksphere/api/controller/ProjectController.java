package com.worksphere.api.controller;

import com.worksphere.api.dto.UpdateTaskStatusRequest;
import com.worksphere.api.model.DeletedProjectRecord;
import com.worksphere.api.model.Project;
import com.worksphere.api.service.ProjectService;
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
 * REST endpoints for managing WorkSphere projects.
 */
@RestController
@RequestMapping("/api/projects")
@CrossOrigin(origins = "*")
public class ProjectController {

    private final ProjectService projectService;

    public ProjectController(ProjectService projectService) {
        this.projectService = projectService;
    }

    @GetMapping
    public ResponseEntity<List<Project>> getProjects() {
        return ResponseEntity.ok(projectService.getAllProjects());
    }

    @PostMapping
    public ResponseEntity<Project> createProject(@RequestBody Project request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(projectService.createProject(request));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<?> updateProjectStatus(
            @PathVariable Long id,
            @RequestHeader(value = "X-User-Role", required = false) String requesterRole,
            @Valid @RequestBody UpdateTaskStatusRequest request
    ) {
        boolean allowed = requesterRole != null &&
                ("ADMIN".equalsIgnoreCase(requesterRole.trim()) || "MANAGER".equalsIgnoreCase(requesterRole.trim()));
        if (!allowed) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("status", 403, "error", "Forbidden", "message", "Only Admin or Manager can update project status."));
        }
        return ResponseEntity.ok(projectService.updateProjectStatus(id, request.getStatus()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteProject(
            @PathVariable Long id,
            @RequestHeader(value = "X-User-Role", required = false) String requesterRole,
            @RequestHeader(value = "X-User-Name", required = false) String requesterName
    ) {
        if (requesterRole == null) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("status", 403, "error", "Forbidden", "message", "Role header is required."));
        }
        String role = requesterRole.trim().toUpperCase();
        if ("EMPLOYEE".equals(role)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("status", 403, "error", "Forbidden", "message", "Employees cannot delete projects."));
        }

        Project project = projectService.findById(id);
        if ("MANAGER".equals(role) && !"COMPLETED".equalsIgnoreCase(project.getStatus())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("status", 403, "error", "Forbidden", "message", "Managers can only delete completed projects."));
        }
        if (!"ADMIN".equals(role) && !"MANAGER".equals(role)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("status", 403, "error", "Forbidden", "message", "Permission denied."));
        }

        String deletedBy = (requesterName == null || requesterName.isBlank()) ? role : requesterName.trim();
        DeletedProjectRecord record = projectService.deleteProject(id, deletedBy);
        return ResponseEntity.ok(record);
    }
}
