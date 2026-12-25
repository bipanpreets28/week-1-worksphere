package com.worksphere.api.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.Instant;

/**
 * Snapshot of a deleted project stored in History.
 */
@Entity
@Table(name = "deleted_projects")
public class DeletedProjectRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long historyId;

    private Long id;

    @Column(nullable = false, length = 150)
    private String name;

    @Column(length = 1000)
    private String description;

    @Column(length = 30)
    private String status;

    @Column(length = 120)
    private String lead;

    @Column(length = 100)
    private String team;

    @Column(nullable = false, length = 120)
    private String deletedBy;

    @Column(nullable = false)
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

    public Long getHistoryId() {
        return historyId;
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
