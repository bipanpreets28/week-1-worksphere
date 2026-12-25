package com.worksphere.api.config;

import com.worksphere.api.model.Project;
import com.worksphere.api.model.Task;
import com.worksphere.api.model.User;
import com.worksphere.api.repository.DeletedProjectRepository;
import com.worksphere.api.repository.DeletedTaskRepository;
import com.worksphere.api.repository.ProjectRepository;
import com.worksphere.api.repository.TaskRepository;
import com.worksphere.api.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.List;

/**
 * Seeds initial workspace data into PostgreSQL when tables are empty.
 */
@Component
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final ProjectRepository projectRepository;
    private final TaskRepository taskRepository;
    private final DeletedTaskRepository deletedTaskRepository;
    private final DeletedProjectRepository deletedProjectRepository;

    public DataInitializer(
            UserRepository userRepository,
            ProjectRepository projectRepository,
            TaskRepository taskRepository,
            DeletedTaskRepository deletedTaskRepository,
            DeletedProjectRepository deletedProjectRepository
    ) {
        this.userRepository = userRepository;
        this.projectRepository = projectRepository;
        this.taskRepository = taskRepository;
        this.deletedTaskRepository = deletedTaskRepository;
        this.deletedProjectRepository = deletedProjectRepository;
    }

    @Override
    public void run(String... args) {
        if (userRepository.count() == 0) {
            userRepository.saveAll(List.of(
                    new User(null, "Aarav Mehta", "admin@worksphere.io", "ADMIN", "Platform Ops"),
                    new User(null, "Priya Sharma", "manager@worksphere.io", "MANAGER", "Engineering"),
                    new User(null, "Rohan Verma", "rohan@worksphere.io", "EMPLOYEE", "Frontend"),
                    new User(null, "Sneha Kapoor", "sneha@worksphere.io", "EMPLOYEE", "Backend"),
                    new User(null, "Kabir Nair", "kabir@worksphere.io", "EMPLOYEE", "QA & DevOps")
            ));
        }

        if (projectRepository.count() == 0 && deletedProjectRepository.count() == 0) {
            projectRepository.saveAll(List.of(
                    new Project(null, "WorkSphere UI", "Responsive React frontend and Kanban workflow.", "ACTIVE", "Priya Sharma", "Frontend"),
                    new Project(null, "Core Backend API", "Spring Boot REST endpoints for tasks, users, and projects.", "ACTIVE", "Priya Sharma", "Backend"),
                    new Project(null, "Enterprise Security", "Role-based access control for Admin, Manager, and Employee.", "PLANNED", "Aarav Mehta", "Platform Ops"),
                    new Project(null, "Database Architecture", "Relational schema and ER diagrams for core entities.", "COMPLETED", "Aarav Mehta", "Architecture")
            ));
        }

        if (taskRepository.count() == 0 && deletedTaskRepository.count() == 0) {
            Instant now = Instant.now();
            taskRepository.saveAll(List.of(
                    new Task(null, "Design login page", "Build responsive login screen with role-aware access.", "TO_DO", "HIGH", "Rohan Verma", "WorkSphere UI", now),
                    new Task(null, "Write API specs", "Document GET, POST, and PATCH /api/tasks contracts.", "TO_DO", "MEDIUM", "Sneha Kapoor", "Core Backend API", now),
                    new Task(null, "Task API", "Implement Spring Boot task endpoints with proper status codes.", "IN_PROGRESS", "HIGH", "Sneha Kapoor", "Core Backend API", now),
                    new Task(null, "Role access rules", "Enforce Admin-only role changes and Manager task assignment.", "IN_PROGRESS", "MEDIUM", "Kabir Nair", "Enterprise Security", now),
                    new Task(null, "Database design", "Create ER diagram covering users, roles, teams, projects, and tasks.", "DONE", "MEDIUM", "Aarav Mehta", "Database Architecture", now),
                    new Task(null, "GitHub setup", "Initialize repository with README, .gitignore, and structured commits.", "DONE", "LOW", "Rohan Verma", "WorkSphere UI", now)
            ));
        }
    }
}
