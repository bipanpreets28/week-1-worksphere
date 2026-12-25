package com.worksphere.api.model;

/**
 * Represents an enterprise project in WorkSphere.
 */
public class Project {

    private Long id;
    private String name;
    private String description;
    private String status;
    private String lead;
    private String team;

    public Project() {
    }

    public Project(Long id, String name, String description, String status, String lead, String team) {
        this.id = id;
        this.name = name;
        this.description = description;
        this.status = status;
        this.lead = lead;
        this.team = team;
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

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getLead() {
        return lead;
    }

    public void setLead(String lead) {
        this.lead = lead;
    }

    public String getTeam() {
        return team;
    }

    public void setTeam(String team) {
        this.team = team;
    }
}
