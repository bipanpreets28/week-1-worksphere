package com.worksphere.api.dto;

import jakarta.validation.constraints.NotBlank;

/**
 * Request payload for updating a task's Kanban status.
 */
public class UpdateTaskStatusRequest {

    @NotBlank(message = "Status is required")
    private String status;

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}
