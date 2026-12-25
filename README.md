# WorkSphere — Enterprise Project & Task Management System

**ReadyNest Corp. — Winter Internship 2026–27 (Full Stack Development — Week 1)**

WorkSphere is an enterprise project and task management platform built to help organizations plan projects, organize teams, track tasks across Kanban workflows, and monitor delivery progress through role-based dashboards (**Admin**, **Manager**, and **Employee**).

---

## Project Roadmap

`Login` → `Dashboard` → `Projects` → `Tasks` → `Kanban` → `Reports`

**Week 1 Focus:** Project planning, environment & GitHub setup, UI wireframes & database design, responsive frontend prototype, and the initial Spring Boot REST API.

---

## Tech Stack

- **Frontend:** React.js, Vite, Tailwind CSS, Lucide Icons
- **Backend:** Java, Spring Boot, Maven (Maven Wrapper included), REST APIs
- **Database Design (Planned):** MySQL / PostgreSQL (Spring Data JPA / Hibernate)
- **Tools:** Git, GitHub, VS Code, Postman

---

## Repository Structure

```text
worksphere/
├── docs/
│   ├── project-planning.md        # Task 1: Problem statement, 3 roles, features & user stories
│   ├── database-er-diagram.md     # Task 3: ER diagram & SQL schema (users, roles, projects, teams, tasks)
│   ├── wireframes.md              # Task 3: UI wireframe specs (Login + 3 role dashboards)
│   └── wireframes.html            # Printable visual wireframes (open in browser for screenshots)
├── frontend/                      # Task 4: Responsive Login + Dashboard + Static Kanban prototype
├── backend/                       # Task 5: Spring Boot REST API (GET & POST /api/tasks)
├── postman/
│   └── WorkSphere-Week1.postman_collection.json
├── vercel.json                    # Zero-config frontend deployment for Vercel
└── netlify.toml                   # Zero-config frontend deployment for Netlify
```

---

## Week 1 Deliverables Checklist

- [x] **Task 1 — Project Planning Document:** [docs/project-planning.md](docs/project-planning.md)
- [x] **Task 2 — Tools & GitHub Setup:** `.gitignore`, `README.md`, structured repo, and 5+ meaningful commits
- [x] **Task 3 — UI Wireframes & Database Design:** [docs/wireframes.md](docs/wireframes.md), [docs/wireframes.html](docs/wireframes.html), [docs/database-er-diagram.md](docs/database-er-diagram.md)
- [x] **Task 4 — Frontend Prototype:** Responsive Login page + Dashboard with static Kanban board (`To Do`, `In Progress`, `Done`)
- [x] **Task 5 — First REST API:** Spring Boot app exposing `GET /api/tasks` and `POST /api/tasks` with Postman collection

---

## How to Run Locally

### 1. Frontend Prototype
```bash
cd frontend
npm install
npm run dev
```
Open the URL shown in the terminal (usually `http://localhost:5173`).

### 2. Backend REST API (Spring Boot)
```bash
cd backend
./mvnw spring-boot:run
```
*(On Windows PowerShell/CMD, run `.\mvnw.cmd spring-boot:run`.)*

The API starts on `http://localhost:8080`:
- `GET http://localhost:8080/api/tasks` — Returns all tasks (`200 OK`)
- `POST http://localhost:8080/api/tasks` — Creates a new task (`201 Created`, or `400 Bad Request` if invalid)

### 3. Testing in Postman
1. Open **Postman** and click **Import**.
2. Select `postman/WorkSphere-Week1.postman_collection.json`.
3. Make sure the Spring Boot backend is running on port `8080`.
4. Run **Get All Tasks** and **Create New Task** and inspect the JSON responses and status codes.
