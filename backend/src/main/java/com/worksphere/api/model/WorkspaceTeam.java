package com.worksphere.api.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.Instant;
import java.util.Arrays;
import java.util.List;

/**
 * JPA entity representing a Manager-created employee team with a chosen lead,
 * assigned project, and shared project brief.
 */
@Entity
@Table(name = "workspace_teams")
public class WorkspaceTeam {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 120)
    private String name;

    @Column(length = 100)
    private String department;

    @Column(nullable = false, length = 150)
    private String leadEmail;

    @Column(nullable = false, length = 120)
    private String leadName;

    @Column(nullable = false, length = 2000)
    private String memberEmailsCsv;

    private Long assignedProjectId;

    @Column(length = 150)
    private String assignedProjectName;

    @Column(length = 3000)
    private String sharedBrief;

    @Column(nullable = false, length = 120)
    private String createdBy;

    @Column(nullable = false)
    private Instant createdAt;

    public WorkspaceTeam() {
    }

    public WorkspaceTeam(
            Long id,
            String name,
            String department,
            String leadEmail,
            String leadName,
            List<String> memberEmails,
            Long assignedProjectId,
            String assignedProjectName,
            String sharedBrief,
            String createdBy,
            Instant createdAt
    ) {
        this.id = id;
        this.name = name;
        this.department = department;
        this.leadEmail = leadEmail;
        this.leadName = leadName;
        this.setMemberEmails(memberEmails);
        this.assignedProjectId = assignedProjectId;
        this.assignedProjectName = assignedProjectName;
        this.sharedBrief = sharedBrief;
        this.createdBy = createdBy;
        this.createdAt = createdAt;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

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

    public String getLeadEmail() {
        return leadEmail;
    }

    public void setLeadEmail(String leadEmail) {
        this.leadEmail = leadEmail;
    }

    public String getLeadName() {
        return leadName;
    }

    public void setLeadName(String leadName) {
        this.leadName = leadName;
    }

    public List<String> getMemberEmails() {
        if (memberEmailsCsv == null || memberEmailsCsv.isBlank()) {
            return List.of();
        }
        return Arrays.stream(memberEmailsCsv.split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .toList();
    }

    public void setMemberEmails(List<String> memberEmails) {
        if (memberEmails == null || memberEmails.isEmpty()) {
            this.memberEmailsCsv = "";
            return;
        }
        this.memberEmailsCsv = String.join(",", memberEmails.stream()
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .distinct()
                .toList());
    }

    public Long getAssignedProjectId() {
        return assignedProjectId;
    }

    public void setAssignedProjectId(Long assignedProjectId) {
        this.assignedProjectId = assignedProjectId;
    }

    public String getAssignedProjectName() {
        return assignedProjectName;
    }

    public void setAssignedProjectName(String assignedProjectName) {
        this.assignedProjectName = assignedProjectName;
    }

    public String getSharedBrief() {
        return sharedBrief;
    }

    public void setSharedBrief(String sharedBrief) {
        this.sharedBrief = sharedBrief;
    }

    public String getCreatedBy() {
        return createdBy;
    }

    public void setCreatedBy(String createdBy) {
        this.createdBy = createdBy;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Instant createdAt) {
        this.createdAt = createdAt;
    }
}
