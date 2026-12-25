# Step-by-Step Guide: Postman, GitHub, Deployment & Submission

This guide walks you through running, testing, pushing, deploying, and submitting **WorkSphere (Week 1)** even if you have never used Git, GitHub, or Postman before.

---

## 1. How to Test Your REST API in Postman (Task 5)

### Step A: Start the Spring Boot Backend
1. Open **VS Code** or **PowerShell** in `D:\Readynest-Internship\week-1-worksphere-anti\backend`.
2. Run:
   ```powershell
   .\mvnw.cmd spring-boot:run
   ```
3. Wait until you see `Started WorkSphereApiApplication` in the terminal (it runs on `http://localhost:8080`). Keep this terminal window open while testing.

### Step B: Import & Run Requests in Postman
1. Open the **Postman** app.
2. Click **Import** (top-left) → drag and drop (or select) `D:\Readynest-Internship\week-1-worksphere-anti\postman\WorkSphere-Week1.postman_collection.json`.
3. Open the **WorkSphere Week 1 REST API** collection on the left sidebar.
4. Click **Get All Tasks (200 OK)** → click **Send**.
   - You should see status **`200 OK`** and a JSON list of 3 initial tasks.
   - **Take a screenshot** of this window for your assessment/LinkedIn!
5. Click **Create Task (201 Created)** → click **Send**.
   - You should see status **`201 Created`** and the newly created task with `"id": 4`.
   - **Take a screenshot** of this too!
6. Click **Create Task - Invalid Payload (400 Bad Request)** → click **Send**.
   - You should see status **`400 Bad Request`** proving your validation works.

---

## 2. How to Run the Frontend Prototype Locally (Task 4)

1. Open a new terminal in `D:\Readynest-Internship\week-1-worksphere-anti\frontend`.
2. Run:
   ```powershell
   npm run dev
   ```
3. Open the `http://localhost:5173` link shown in your browser.
4. Test the Login page (try entering email/password or clicking **Admin / Manager / Employee** Quick Demo buttons) and view the Dashboard + Kanban board (`To Do`, `In Progress`, `Done`).
5. **Take screenshots** of the Login page, Dashboard (desktop & mobile view via `F12` → device toolbar), and `docs/wireframes.html` for your LinkedIn post.

---

## 3. How to Push to a Public GitHub Repository (Task 2)

Your local Git commits (`5 meaningful commits`) are already created inside `D:\Readynest-Internship\week-1-worksphere-anti`.

1. Go to [github.com](https://github.com) and sign in.
2. Click **+** (top-right) → **New repository**.
3. Name it `worksphere-week1` (or `worksphere`), select **Public**, and **do NOT** check "Add a README file" (we already have one). Click **Create repository**.
4. Copy the repository URL (e.g., `https://github.com/<your-username>/worksphere-week1.git`).
5. In PowerShell inside `D:\Readynest-Internship\week-1-worksphere-anti`, run:
   ```powershell
   git remote add origin https://github.com/<your-username>/worksphere-week1.git
   git push -u origin main
   ```

---

## 4. How to Deploy the Prototype on Vercel (or Netlify)

### Option A: Vercel (Recommended)
1. Go to [vercel.com](https://vercel.com) and sign in with GitHub.
2. Click **Add New... → Project** and import your `worksphere-week1` repository.
3. Because `vercel.json` is already included at the project root, just click **Deploy**!
4. Once deployed, copy your live URL (e.g., `https://worksphere-week1.vercel.app`).

### Option B: Netlify
1. Go to [netlify.com](https://netlify.com) → **Add new site → Import an existing project** → choose GitHub → pick your repo.
2. `netlify.toml` is already configured at the root, so click **Deploy site**.

---

## 5. Submission Checklist (`internship.readynest.in`)

1. **Post on LinkedIn** with screenshots (Login page, Kanban Dashboard, Wireframes/ER diagram, Postman `200 OK` / `201 Created`) and copy the post URL.
2. Log in at **internship.readynest.in**, open your Dashboard, and fill in:
   - **GitHub repository link:** Your public GitHub URL
   - **Deployment link:** Your Vercel/Netlify URL
   - **LinkedIn post link:** Your LinkedIn post URL
   - **Tech stack used:** `React.js, Vite, Tailwind CSS, Java, Spring Boot, Maven, Git, GitHub, Postman, Vercel`
   - **Project description (example — 64 words, within the 30–100 word limit):**
     > WorkSphere is an enterprise project and task management system designed with role-based workflows for Admins, Managers, and Employees. In Week 1, I completed the project planning document, database ER design, UI wireframes, a responsive React and Tailwind CSS frontend prototype featuring a login screen and Kanban dashboard, and a Spring Boot REST API supporting GET and POST /api/tasks endpoints tested in Postman.
