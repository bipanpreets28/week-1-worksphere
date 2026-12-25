package com.worksphere.api.dto;

import jakarta.validation.constraints.NotBlank;

/**
 * Request payload for updating a user's workspace role (Admin only).
 */
public class UpdateUserRoleRequest {

    @NotBlank(message = "Role is required")
    private String role;

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }
}
