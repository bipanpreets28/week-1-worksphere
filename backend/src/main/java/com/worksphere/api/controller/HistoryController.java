package com.worksphere.api.controller;

import com.worksphere.api.service.HistoryService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

/**
 * REST endpoints for viewing deletion history and restoring items (Admin only).
 */
@RestController
@RequestMapping("/api/history")
@CrossOrigin(origins = "*")
public class HistoryController {

    private final HistoryService historyService;

    public HistoryController(HistoryService historyService) {
        this.historyService = historyService;
    }

    @GetMapping
    public ResponseEntity<Map<String, Object>> getHistory() {
        return ResponseEntity.ok(historyService.getHistory());
    }

    @PostMapping("/tasks/{historyId}/restore")
    public ResponseEntity<?> restoreTask(
            @PathVariable Long historyId,
            @RequestHeader(value = "X-User-Role", required = false) String requesterRole
    ) {
        if (requesterRole == null || !"ADMIN".equalsIgnoreCase(requesterRole.trim())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("status", 403, "error", "Forbidden", "message", "Only an Admin can restore items from history."));
        }
        return ResponseEntity.ok(historyService.restoreTask(historyId));
    }

    @PostMapping("/projects/{historyId}/restore")
    public ResponseEntity<?> restoreProject(
            @PathVariable Long historyId,
            @RequestHeader(value = "X-User-Role", required = false) String requesterRole
    ) {
        if (requesterRole == null || !"ADMIN".equalsIgnoreCase(requesterRole.trim())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("status", 403, "error", "Forbidden", "message", "Only an Admin can restore items from history."));
        }
        return ResponseEntity.ok(historyService.restoreProject(historyId));
    }
}
