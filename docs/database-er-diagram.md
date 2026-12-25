# Task 3: Database Design & ER Diagram — WorkSphere

This document defines the relational database schema for **WorkSphere**, covering the five core entities required in Week 1: **`users`**, **`roles`**, **`teams`**, **`projects`**, and **`tasks`**.

---

## 1. Entity-Relationship (ER) Diagram

```mermaid
erDiagram
    ROLES ||--o{ USERS : "assigned to"
    TEAMS ||--o{ USERS : "includes"
    USERS ||--o{ TEAMS : "manages (manager_id)"
    TEAMS ||--o{ PROJECTS : "owns"
    USERS ||--o{ PROJECTS : "leads (created_by)"
    PROJECTS ||--o{ TASKS : "contains"
    USERS ||--o{ TASKS : "assigned to (assignee_id)"
    USERS ||--o{ TASKS : "created by (created_by)"

    ROLES {
        BIGINT id PK
        VARCHAR name UK "ADMIN | MANAGER | EMPLOYEE"
        VARCHAR description
        TIMESTAMP created_at
    }

    TEAMS {
        BIGINT id PK
        VARCHAR name UK
        VARCHAR department
        BIGINT manager_id FK "references users(id)"
        TIMESTAMP created_at
    }

    USERS {
        BIGINT id PK
        VARCHAR full_name
        VARCHAR email UK
        VARCHAR password_hash
        BIGINT role_id FK "references roles(id)"
        BIGINT team_id FK "references teams(id)"
        BOOLEAN is_active
        TIMESTAMP created_at
    }

    PROJECTS {
        BIGINT id PK
        VARCHAR name
        TEXT description
        VARCHAR status "PLANNED | ACTIVE | ON_HOLD | COMPLETED"
        DATE start_date
        DATE end_date
        BIGINT team_id FK "references teams(id)"
        BIGINT created_by FK "references users(id)"
        TIMESTAMP created_at
    }

    TASKS {
        BIGINT id PK
        VARCHAR title
        TEXT description
        VARCHAR status "TO_DO | IN_PROGRESS | DONE"
        VARCHAR priority "LOW | MEDIUM | HIGH"
        DATE due_date
        BIGINT project_id FK "references projects(id)"
        BIGINT assignee_id FK "references users(id)"
        BIGINT created_by FK "references users(id)"
        TIMESTAMP created_at
        TIMESTAMP updated_at
    }
```

---

## 2. Relationships Summary

1. **`roles` → `users` (1 : N):** Each user has one primary role (`ADMIN`, `MANAGER`, or `EMPLOYEE`), and one role can belong to many users.
2. **`teams` → `users` (1 : N):** A team contains multiple employees/members; each user belongs to a team (nullable for system-wide admins).
3. **`users` → `teams` (1 : N as manager):** A user with the `MANAGER` role leads one or more teams (`teams.manager_id`).
4. **`teams` → `projects` (1 : N):** Each project is owned by a team; a team can execute multiple projects.
5. **`projects` → `tasks` (1 : N):** Each task belongs to a project; a project contains many tasks.
6. **`users` → `tasks` (1 : N as assignee / creator):** A user can create tasks and be assigned multiple tasks (`assignee_id`, `created_by`).

---

## 3. SQL Schema (PostgreSQL / MySQL Compatible)

```sql
CREATE TABLE roles (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(50) NOT NULL UNIQUE,
    description VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE teams (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL UNIQUE,
    department VARCHAR(100),
    manager_id BIGINT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE users (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role_id BIGINT NOT NULL,
    team_id BIGINT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_users_role FOREIGN KEY (role_id) REFERENCES roles(id),
    CONSTRAINT fk_users_team FOREIGN KEY (team_id) REFERENCES teams(id)
);

ALTER TABLE teams
    ADD CONSTRAINT fk_teams_manager FOREIGN KEY (manager_id) REFERENCES users(id);

CREATE TABLE projects (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(150) NOT NULL,
    description TEXT,
    status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',
    start_date DATE,
    end_date DATE,
    team_id BIGINT NOT NULL,
    created_by BIGINT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_projects_team FOREIGN KEY (team_id) REFERENCES teams(id),
    CONSTRAINT fk_projects_creator FOREIGN KEY (created_by) REFERENCES users(id)
);

CREATE TABLE tasks (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    status VARCHAR(30) NOT NULL DEFAULT 'TO_DO',
    priority VARCHAR(20) NOT NULL DEFAULT 'MEDIUM',
    due_date DATE,
    project_id BIGINT NOT NULL,
    assignee_id BIGINT NULL,
    created_by BIGINT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_tasks_project FOREIGN KEY (project_id) REFERENCES projects(id),
    CONSTRAINT fk_tasks_assignee FOREIGN KEY (assignee_id) REFERENCES users(id),
    CONSTRAINT fk_tasks_creator FOREIGN KEY (created_by) REFERENCES users(id)
);
```
