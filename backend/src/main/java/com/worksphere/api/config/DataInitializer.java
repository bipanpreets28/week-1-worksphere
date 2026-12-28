package com.worksphere.api.config;

import com.worksphere.api.model.Project;
import com.worksphere.api.model.Task;
import com.worksphere.api.model.User;
import com.worksphere.api.model.WorkspaceTeam;
import com.worksphere.api.repository.DeletedProjectRepository;
import com.worksphere.api.repository.DeletedTaskRepository;
import com.worksphere.api.repository.ProjectRepository;
import com.worksphere.api.repository.TaskRepository;
import com.worksphere.api.repository.UserRepository;
import com.worksphere.api.repository.WorkspaceTeamRepository;
import com.worksphere.api.service.UserService;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.List;
import java.util.Map;

/**
 * Seeds initial workspace data into PostgreSQL when tables are empty
 * and ensures seeded accounts have distinct hashed passwords.
 */
@Component
public class DataInitializer implements CommandLineRunner {

    private static final Map<String, String> DEFAULT_PASSWORDS = Map.of(
            "admin@worksphere.io", "Admin@101",
            "manager@worksphere.io", "Manager@202",
            "rohan@worksphere.io", "Rohan@303",
            "sneha@worksphere.io", "Sneha@404",
            "kabir@worksphere.io", "Kabir@505"
    );

    private final UserRepository userRepository;
    private final UserService userService;
    private final ProjectRepository projectRepository;
    private final TaskRepository taskRepository;
    private final DeletedTaskRepository deletedTaskRepository;
    private final DeletedProjectRepository deletedProjectRepository;
    private final WorkspaceTeamRepository workspaceTeamRepository;

    public DataInitializer(
            UserRepository userRepository,
            UserService userService,
            ProjectRepository projectRepository,
            TaskRepository taskRepository,
            DeletedTaskRepository deletedTaskRepository,
            DeletedProjectRepository deletedProjectRepository,
            WorkspaceTeamRepository workspaceTeamRepository
    ) {
        this.userRepository = userRepository;
        this.userService = userService;
        this.projectRepository = projectRepository;
        this.taskRepository = taskRepository;
        this.deletedTaskRepository = deletedTaskRepository;
        this.deletedProjectRepository = deletedProjectRepository;
        this.workspaceTeamRepository = workspaceTeamRepository;
    }

    @Override
    public void run(String... args) {
        if (userRepository.count() == 0) {
            userRepository.saveAll(List.of(
                    new User(null, "Aarav Mehta", "admin@worksphere.io", "ADMIN", "Platform Ops", userService.hashPassword("Admin@101")),
                    new User(null, "Priya Sharma", "manager@worksphere.io", "MANAGER", "Engineering", userService.hashPassword("Manager@202")),
                    new User(null, "Rohan Verma", "rohan@worksphere.io", "EMPLOYEE", "Frontend", userService.hashPassword("Rohan@303")),
                    new User(null, "Sneha Kapoor", "sneha@worksphere.io", "EMPLOYEE", "Backend", userService.hashPassword("Sneha@404")),
                    new User(null, "Kabir Nair", "kabir@worksphere.io", "EMPLOYEE", "QA & DevOps", userService.hashPassword("Kabir@505"))
            ));
        } else {
            List<User> existing = userRepository.findAll();
            for (User u : existing) {
                boolean changed = false;
                if (u.getPasswordHash() == null || u.getPasswordHash().isBlank()) {
                    String fallback = DEFAULT_PASSWORDS.getOrDefault(u.getEmail().toLowerCase(), "WorkSphere@999");
                    u.setPasswordHash(userService.hashPassword(fallback));
                    changed = true;
                }
                if (u.getAccountStatus() == null || u.getAccountStatus().isBlank()) {
                    u.setAccountStatus("APPROVED");
                    changed = true;
                }
                if (changed) {
                    userRepository.save(u);
                }
            }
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

        if (workspaceTeamRepository.count() == 0) {
            Instant now = Instant.now();
            workspaceTeamRepository.saveAll(List.of(
                    new WorkspaceTeam(
                            null,
                            "Frontend Squad",
                            "Frontend",
                            "rohan@worksphere.io",
                            "Rohan Verma",
                            List.of("rohan@worksphere.io", "kabir@worksphere.io"),
                            1L,
                            "WorkSphere UI",
                            "Deliver responsive Login, Kanban board, and Dark Mode polish. Coordinate with Kabir on UI verification before Friday release.",
                            "Priya Sharma",
                            now
                    ),
                    new WorkspaceTeam(
                            null,
                            "Backend Core",
                            "Backend",
                            "sneha@worksphere.io",
                            "Sneha Kapoor",
                            List.of("sneha@worksphere.io", "kabir@worksphere.io"),
                            2L,
                            "Core Backend API",
                            "Maintain Spring Boot REST endpoints, PostgreSQL JPA schemas, and Postman API documentation.",
                            "Priya Sharma",
                            now
                    )
            ));
        }
    }
}
