package com.worksphere.api.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.Instant;

/**
 * Snapshot of a deleted task stored in History.
 */
@Entity
@Table(name = "deleted_tasks")
public class DeletedTaskRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long historyId;

    private Long id;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(length = 1000)
    private String description;

    @Column(length = 30)
    private String status;

    @Column(length = 20)
    private String priority;

    @Column(length = 120)
    private String assignee;

    @Column(length = 150)
    private String project;

    @Column(length = 30)
    private String dueDate;

    @Column(nullable = false, length = 120)
    private String deletedBy;

    @Column(nullable = false)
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
        this.dueDate = task.getDueDate();
        this.deletedBy = deletedBy;
        this.deletedAt = deletedAt;
    }

    public Long getHistoryId() {
        return historyId;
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

    public String getDueDate() {
        return dueDate;
    }

    public String getDeletedBy() {
        return deletedBy;
    }

    public Instant getDeletedAt() {
        return deletedAt;
    }
}
