package com.worksphere.api.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/**
 * JPA entity representing a WorkSphere workspace member, role, and approval status.
 */
@Entity
@Table(name = "users")
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 120)
    private String fullName;

    @Column(nullable = false, unique = true, length = 150)
    private String email;

    @Column(nullable = false, length = 30)
    private String role;

    @Column(nullable = false, length = 100)
    private String team;

    @Column(length = 30)
    private String accountStatus = "APPROVED";

    @JsonIgnore
    @Column(length = 255)
    private String passwordHash;

    public User() {
    }

    public User(Long id, String fullName, String email, String role, String team) {
        this.id = id;
        this.fullName = fullName;
        this.email = email;
        this.role = role;
        this.team = team;
        this.accountStatus = "APPROVED";
    }

    public User(Long id, String fullName, String email, String role, String team, String passwordHash) {
        this(id, fullName, email, role, team);
        this.passwordHash = passwordHash;
    }

    public User(Long id, String fullName, String email, String role, String team, String accountStatus, String passwordHash) {
        this(id, fullName, email, role, team, passwordHash);
        this.accountStatus = accountStatus == null ? "APPROVED" : accountStatus;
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

    public String getAccountStatus() {
        return accountStatus == null ? "APPROVED" : accountStatus;
    }

    public void setAccountStatus(String accountStatus) {
        this.accountStatus = accountStatus;
    }

    public String getPasswordHash() {
        return passwordHash;
    }

    public void setPasswordHash(String passwordHash) {
        this.passwordHash = passwordHash;
    }
}
