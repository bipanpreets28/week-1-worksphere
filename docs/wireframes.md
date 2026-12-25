# Task 3: UI Wireframes — WorkSphere

This document specifies the low-fidelity UI wireframes for **1 Login screen** and **3 Role-Based Dashboards** (**Admin**, **Manager**, and **Employee**).  
An interactive visual version of all four wireframes is available in [wireframes.html](wireframes.html) (open in a browser to view or take screenshots).

---

## 1. Login Page Wireframe

```text
+-------------------------------------------------------------------+
|  [WorkSphere Logo]   Enterprise Project & Task Management         |
+-------------------------------------------------------------------+
|                                 |                                 |
|   Welcome to WorkSphere         |   Sign In                       |
|   - Plan projects & teams       |   Email:    [ user@company.com ]|
|   - Track Kanban workflows      |   Password: [ •••••••••••••••• ]|
|   - Role-based dashboards       |   Role:     [ Admin v ]         |
|                                 |   [ ] Remember me  Forgot pass? |
|   [Illustration / Status Card]  |   [       Sign In Button      ] |
|                                 |   Demo quick-login: Admin / Mgr |
+-------------------------------------------------------------------+
```

---

## 2. Dashboard 1 — Admin Dashboard Wireframe

Focus: Organization-wide visibility, user & role governance, team health.

```text
+------------+------------------------------------------------------+
| WorkSphere |  Admin Dashboard         [+ Invite User] [Avatar]    |
+------------+------------------------------------------------------+
| > Dashboard|  [ Total Projects: 8 ] [ Active Users: 42 ] [ Done ] |
|   Projects |------------------------------------------------------|
|   Team     |  Kanban Overview (Org-Wide)                          |
|   Tasks    |  +--------------+ +--------------+ +---------------+ |
|   Reports  |  | To Do        | | In Progress  | | Done          | |
|            |  | - Role setup | | - SSO Config | | - DB Design   | |
|   [Admin]  |  | - Audit log  | | - Team sync  | | - GitHub Repo | |
|   Settings |  +--------------+ +--------------+ +---------------+ |
|            |------------------------------------------------------|
|            |  User & Role Management Table (Admin | Mgr | Emp)    |
+------------+------------------------------------------------------+
```

---

## 3. Dashboard 2 — Manager Dashboard Wireframe

Focus: Project delivery, task assignment, team Kanban bottleneck tracking.

```text
+------------+------------------------------------------------------+
| WorkSphere |  Manager Dashboard       [+ New Task] [+ New Project]|
+------------+------------------------------------------------------+
| > Dashboard|  [ Team Projects: 3 ] [ Open Tasks: 14 ] [ Done: 29 ]|
|   Projects |------------------------------------------------------|
|   Team     |  Sprint Kanban Board                                 |
|   Tasks    |  +--------------+ +--------------+ +---------------+ |
|   Reports  |  | To Do        | | In Progress  | | Done          | |
|            |  | - API Specs  | | - Task API   | | - Wireframes  | |
|            |  | - Auth Guard | | - Role Guard | | - ER Schema   | |
|            |  +--------------+ +--------------+ +---------------+ |
|            |------------------------------------------------------|
|            |  Team Workload Breakdown (Tasks per Employee)        |
+------------+------------------------------------------------------+
```

---

## 4. Dashboard 3 — Employee Dashboard Wireframe

Focus: Personal assigned tasks, daily priorities, quick status updates.

```text
+------------+------------------------------------------------------+
| WorkSphere |  Employee Dashboard      [My Tasks] [Profile Avatar] |
+------------+------------------------------------------------------+
| > Dashboard|  [ My Projects: 2 ] [ Assigned: 6 ] [ Completed: 11 ]|
|   Projects |------------------------------------------------------|
|   Tasks    |  My Kanban Board                                     |
|   Reports  |  +--------------+ +--------------+ +---------------+ |
|            |  | To Do        | | In Progress  | | Done          | |
|            |  | - Login UI   | | - Navbar CSS | | - Repo Setup  | |
|            |  | - Form Check | | - Card Grid  | | - Env Config  | |
|            |  +--------------+ +--------------+ +---------------+ |
|            |------------------------------------------------------|
|            |  Upcoming Deadlines (Next 7 Days)                    |
+------------+------------------------------------------------------+
```
