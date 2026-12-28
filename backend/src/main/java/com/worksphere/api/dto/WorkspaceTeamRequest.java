package com.worksphere.api.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;

import java.util.List;

/**
 * Request payload for Manager creating or updating an employee team with lead and project brief.
 */
public class WorkspaceTeamRequest {

    @NotBlank(message = "Team name is required")
    @Size(max = 120, message = "Team name must be at most 120 characters")
    private String name;

    @Size(max = 100, message = "Department must be at most 100 characters")
    private String department;

    @NotEmpty(message = "Select at least one employee for the team")
    private List<String> memberEmails;

    @NotBlank(message = "Choose a team lead from the selected members")
    private String leadEmail;

    private Long assignedProjectId;

    @Size(max = 3000, message = "Shared project brief must be at most 3000 characters")
    private String sharedBrief;

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getDepartment() {
        return department;
    }

    public void setDepartment(String department) {
        this.department = department;
    }

    public List<String> getMemberEmails() {
        return memberEmails;
    }

    public void setMemberEmails(List<String> memberEmails) {
        this.memberEmails = memberEmails;
    }

    public String getLeadEmail() {
        return leadEmail;
    }

    public void setLeadEmail(String leadEmail) {
        this.leadEmail = leadEmail;
    }

    public Long getAssignedProjectId() {
        return assignedProjectId;
    }

    public void setAssignedProjectId(Long assignedProjectId) {
        this.assignedProjectId = assignedProjectId;
    }

    public String getSharedBrief() {
        return sharedBrief;
    }

    public void setSharedBrief(String sharedBrief) {
        this.sharedBrief = sharedBrief;
    }
}
