package com.worksphere.api.model;

/**
 * Represents a WorkSphere workspace member and their current role.
 */
public class User {

    private Long id;
    private String fullName;
    private String email;
    private String role;
    private String team;

    public User() {
    }

    public User(Long id, String fullName, String email, String role, String team) {
        this.id = id;
        this.fullName = fullName;
        this.email = email;
        this.role = role;
        this.team = team;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public String getTeam() {
        return team;
    }

    public void setTeam(String team) {
        this.team = team;
    }
}
