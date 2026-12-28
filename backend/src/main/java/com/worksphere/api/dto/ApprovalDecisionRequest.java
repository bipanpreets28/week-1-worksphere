package com.worksphere.api.dto;

import jakarta.validation.constraints.NotBlank;

/**
 * Request payload for Manager/Admin approving or rejecting a pending user signup.
 */
public class ApprovalDecisionRequest {

    @NotBlank(message = "Decision is required (APPROVED or REJECTED)")
    private String status;

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}
