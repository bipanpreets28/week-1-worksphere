package com.worksphere.api.model;

import java.time.Instant;

/**
 * Snapshot of a deleted project stored in History.
 */
public class DeletedProjectRecord {

    private Long id;
    private String name;
    private String description;
    private String status;
    private String lead;
    private String team;
    private String deletedBy;
    private Instant deletedAt;

    public DeletedProjectRecord() {
    }

    public DeletedProjectRecord(Project project, String deletedBy, Instant deletedAt) {
        this.id = project.getId();
        this.name = project.getName();
        this.description = project.getDescription();
        this.status = project.getStatus();
        this.lead = project.getLead();
        this.team = project.getTeam();
        this.deletedBy = deletedBy;
        this.deletedAt = deletedAt;
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getDescription() {
        return description;
    }

    public String getStatus() {
        return status;
    }

    public String getLead() {
        return lead;
    }

    public String getTeam() {
        return team;
    }

    public String getDeletedBy() {
        return deletedBy;
    }

    public Instant getDeletedAt() {
        return deletedAt;
    }
}
