package com.worksphere.api.controller;

import com.worksphere.api.dto.WorkspaceTeamRequest;
import com.worksphere.api.model.WorkspaceTeam;
import com.worksphere.api.service.WorkspaceTeamService;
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
 * REST endpoints for Manager-created employee teams.
 * Admin and Employees can view teams; only Managers can create, edit, or delete teams.
 */
@RestController
@RequestMapping("/api/teams")
@CrossOrigin(origins = "*")
public class WorkspaceTeamController {

    private final WorkspaceTeamService workspaceTeamService;

    public WorkspaceTeamController(WorkspaceTeamService workspaceTeamService) {
        this.workspaceTeamService = workspaceTeamService;
    }

    @GetMapping
    public ResponseEntity<List<WorkspaceTeam>> getAllTeams() {
        return ResponseEntity.ok(workspaceTeamService.getAllTeams());
    }

    @PostMapping
    public ResponseEntity<?> createTeam(
            @RequestHeader(value = "X-User-Role", required = false) String requesterRole,
            @RequestHeader(value = "X-User-Name", required = false) String requesterName,
            @Valid @RequestBody WorkspaceTeamRequest request
    ) {
        if (requesterRole == null || !"MANAGER".equalsIgnoreCase(requesterRole.trim())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("status", 403, "error", "Forbidden", "message", "Only a Manager can create teams. Admin has view-only access."));
        }
        String createdBy = (requesterName == null || requesterName.isBlank()) ? "Manager" : requesterName.trim();
        WorkspaceTeam created = workspaceTeamService.createTeam(request, createdBy);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PatchMapping("/{id}")
    public ResponseEntity<?> updateTeam(
            @PathVariable Long id,
            @RequestHeader(value = "X-User-Role", required = false) String requesterRole,
            @Valid @RequestBody WorkspaceTeamRequest request
    ) {
        if (requesterRole == null || !"MANAGER".equalsIgnoreCase(requesterRole.trim())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("status", 403, "error", "Forbidden", "message", "Only a Manager can update teams. Admin has view-only access."));
        }
        return ResponseEntity.ok(workspaceTeamService.updateTeam(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteTeam(
            @PathVariable Long id,
            @RequestHeader(value = "X-User-Role", required = false) String requesterRole
    ) {
        if (requesterRole == null || !"MANAGER".equalsIgnoreCase(requesterRole.trim())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("status", 403, "error", "Forbidden", "message", "Only a Manager can delete teams."));
        }
        workspaceTeamService.deleteTeam(id);
        return ResponseEntity.ok(Map.of("deletedTeamId", id));
    }
}
