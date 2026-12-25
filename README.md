# WorkSphere — Enterprise Project & Task Management System

**ReadyNest Corp. — Winter Internship 2026–27 (Full Stack Development — Week 1)**

WorkSphere is an enterprise project and task management platform built to help organizations plan projects, organize teams, track tasks across interactive Kanban workflows, and monitor delivery progress through role-based dashboards (**Admin**, **Manager**, and **Employee**) backed by **Spring Boot** and **Neon PostgreSQL**.

---

## Project Roadmap

`Login` → `Dashboard` → `Projects` → `Tasks` → `Kanban` → `Reports` → `History`

---

## Tech Stack

- **Frontend:** React.js, Vite, Tailwind CSS, Lucide Icons
- **Backend:** Java, Spring Boot, Spring Data JPA, Spring Security Crypto (BCrypt), Maven Wrapper
- **Database:** Neon PostgreSQL (with H2 PostgreSQL-mode test profile)
- **Tools & Deployment:** Git, GitHub, VS Code, Postman, Vercel / Netlify

---

## Key Features Implemented

- **Per-User Authentication (`LoginPage` & `/api/auth`):** Individual BCrypt-hashed passwords per user, self-service **Change Password**, and **Admin-only Password Reset**.
- **Role-Based Access Control (RBAC):**
  - **Admin:** Full access across all pages — add/remove team members, change roles (with **last-Admin protection**), reset passwords, manage projects/tasks, and restore deleted items from **History**.
  - **Manager:** Create projects, mark projects completed, delete completed projects, assign tasks to a single person or everyone (starting in `To Do`), and delete tasks to **History**.
  - **Employee:** View assigned tasks, move tasks across `To Do` → `In Progress` → `Completed`, and inspect **History** (read-only).
- **Interactive Kanban Board:** Drag-and-drop cards or click status buttons across `To Do`, `In Progress`, and `Completed`, with optional due dates.
- **Deletion History & Restore:** Deleted tasks and projects are stored in `deleted_tasks` and `deleted_projects` tables and can be viewed in **History** (and restored by Admin).

---

## Repository Structure

```text
worksphere/
├── docs/
│   ├── project-planning.md        # Task 1: Problem statement, 3 roles, features & user stories
│   ├── database-er-diagram.md     # Task 3: ER diagram & SQL schema
│   ├── wireframes.md              # Task 3: UI wireframe specs (Login + 3 role dashboards)
│   ├── wireframes.html            # Visual wireframes (open in browser for screenshots)
│   └── STEP-BY-STEP-GUIDE.md      # Beginner guide for Postman, GitHub, Vercel & submission
├── frontend/                      # Task 4: Responsive React + Vite + Tailwind app
├── backend/                       # Task 5+: Spring Boot + JPA + Neon PostgreSQL REST API
│   └── .env.example               # Template for Neon DB_URL, DB_USERNAME, DB_PASSWORD
├── postman/
│   └── WorkSphere-Week1.postman_collection.json
├── vercel.json                    # Zero-config frontend deployment for Vercel
└── netlify.toml                   # Zero-config frontend deployment for Netlify
```

---

## How to Run Locally

### 1. Configure Neon PostgreSQL (`backend/.env`)
```powershell
Copy-Item backend\.env.example backend\.env
```
Add your Neon connection string (`postgresql://...` or `jdbc:postgresql://...`) inside `backend/.env` (ignored by Git).

### 2. Start the Spring Boot Backend
```powershell
cd backend
.\mvnw.cmd spring-boot:run
```
API starts on `http://localhost:8080`:
- `POST /api/auth/login` & `PATCH /api/auth/password`
- `GET /api/tasks`, `POST /api/tasks`, `PATCH /api/tasks/{id}/status`, `DELETE /api/tasks/{id}`
- `GET /api/users`, `POST /api/users`, `PATCH /api/users/{id}/role`, `PATCH /api/users/{id}/password`, `DELETE /api/users/{id}`
- `GET /api/projects`, `POST /api/projects`, `PATCH /api/projects/{id}/status`, `DELETE /api/projects/{id}`
- `GET /api/history`, `POST /api/history/tasks/{historyId}/restore`, `POST /api/history/projects/{historyId}/restore`

### 3. Start the Frontend
```powershell
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.
