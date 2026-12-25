# Task 1: Project Planning Document — WorkSphere

**Project Title:** WorkSphere: Enterprise Project & Task Management System  
**Program:** ReadyNest Corp. — Winter Internship 2026–27 (Full Stack Development, Week 1)

---

## 1. Problem Statement

Modern organizations and engineering teams frequently rely on fragmented tools—spreadsheets, chat threads, and ad-hoc documents—to track project deliverables, assign responsibilities, and monitor deadlines. This fragmentation causes:

- **Lack of visibility:** Managers and administrators cannot quickly see project health, overdue tasks, or team workload in one place.
- **Unclear ownership:** Employees struggle to prioritize daily work when task statuses, priorities, and project context are scattered.
- **No role-based governance:** Without distinct permissions for Admins, Managers, and Employees, sensitive project configurations and reporting metrics are either unprotected or inaccessible to the right people.

**WorkSphere** solves these challenges by providing a centralized, role-based enterprise project and task management web application with structured project tracking, team organization, Kanban workflow boards, and actionable progress reports.

---

## 2. User Roles & Responsibilities (3 Roles)

| Role | Scope | Core Responsibilities & Permissions |
| :--- | :--- | :--- |
| **Admin** | Organization-wide | Manages user accounts and role assignments (`Admin`, `Manager`, `Employee`); creates and oversees teams/departments; configures system-wide policies; views organization-level project & completion reports. |
| **Manager** | Team & Project level | Creates and manages projects; assigns team members to projects; creates, prioritizes, and delegates tasks; monitors team Kanban progress (`To Do`, `In Progress`, `Done`); generates project status reports. |
| **Employee** | Personal & Assigned Tasks | Logs in to view assigned projects and tasks; updates task progress across Kanban statuses (`To Do` → `In Progress` → `Done`); adds work notes/updates; tracks personal deadlines and completed tasks. |

---

## 3. Feature List

### Core Modules (Full Project Roadmap)
1. **Authentication & Role-Based Access (`Login`)**
   - Secure sign-in page with email/password validation and role-aware redirection.
   - JWT-based authentication & Spring Security authorization (planned in later weeks).
2. **Executive & Role Dashboards (`Dashboard`)**
   - KPI summary cards: Active Projects, Open Tasks, Completed Tasks.
   - Quick-view Kanban board and recent activity overview tailored to Admin, Manager, or Employee.
3. **Project & Team Management (`Projects` & `Team`)**
   - Create, edit, and archive projects with start/end dates and status tracking.
   - Organize employees into functional teams led by managers.
4. **Task Tracking & Kanban Board (`Tasks` & `Kanban`)**
   - Create tasks with title, description, priority (`Low`, `Medium`, `High`), assignee, and due date.
   - Interactive Kanban board columns: `To Do`, `In Progress`, `Done`.
5. **Analytics & Reporting (`Reports`)**
   - Task completion rates, overdue task summaries, and team velocity metrics.
6. **RESTful Backend & Persistence (`Spring Boot API`)**
   - Versioned REST endpoints (`/api/tasks`, `/api/projects`, `/api/users`, `/api/teams`) backed by relational database storage.

---

## 4. User Stories

### Admin User Stories
- **US-01:** As an **Admin**, I want to create user accounts and assign roles (`Admin`, `Manager`, `Employee`) so that every team member has appropriate system access.
- **US-02:** As an **Admin**, I want to create and manage teams so that employees and managers can be grouped by department or project track.
- **US-03:** As an **Admin**, I want to view an organization-wide dashboard showing total projects, open tasks, and completed tasks so I can monitor overall company delivery.

### Manager User Stories
- **US-04:** As a **Manager**, I want to create new projects and assign team members to them so that project scope and ownership are clearly defined.
- **US-05:** As a **Manager**, I want to create tasks with priorities and due dates and assign them to employees so my team knows what to deliver next.
- **US-06:** As a **Manager**, I want to view a Kanban board (`To Do`, `In Progress`, `Done`) for my projects so I can spot bottlenecks early.

### Employee User Stories
- **US-07:** As an **Employee**, I want to log into WorkSphere and see only the tasks and projects relevant to my work so I can focus without clutter.
- **US-08:** As an **Employee**, I want to move my tasks from `To Do` to `In Progress` and `Done` so my manager sees real-time progress without status meetings.
- **US-09:** As an **Employee**, I want to view my completed task count and upcoming deadlines on my dashboard so I can manage my daily workload effectively.
