package com.worksphere.api.model;

import java.time.Instant;

/**
 * Snapshot of a deleted task stored in History.
 */
public class DeletedTaskRecord {

    private Long id;
    private String title;
    private String description;
    private String status;
    private String priority;
    private String assignee;
    private String project;
    private String deletedBy;
    private Instant deletedAt;

    public DeletedTaskRecord() {
    }

    public DeletedTaskRecord(Task task, String deletedBy, Instant deletedAt) {
        this.id = task.getId();
        this.title = task.getTitle();
        this.description = task.getDescription();
        this.status = task.getStatus();
        this.priority = task.getPriority();
        this.assignee = task.getAssignee();
        this.project = task.getProject();
        this.deletedBy = deletedBy;
        this.deletedAt = deletedAt;
    }

    public Long getId() {
        return id;
    }

    public String getTitle() {
        return title;
    }

    public String getDescription() {
        return description;
    }

    public String getStatus() {
        return status;
    }

    public String getPriority() {
        return priority;
    }

    public String getAssignee() {
        return assignee;
    }

    public String getProject() {
        return project;
    }

    public String getDeletedBy() {
        return deletedBy;
    }

    public Instant getDeletedAt() {
        return deletedAt;
    }
}
