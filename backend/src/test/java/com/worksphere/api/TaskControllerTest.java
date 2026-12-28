package com.worksphere.api;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class TaskControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void getTasksReturns200WithSeededTasks() throws Exception {
        mockMvc.perform(get("/api/tasks"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].title").exists());
    }

    @Test
    void createTaskReturns201Created() throws Exception {
        String payload = """
                {
                  "title": "Write Postman tests",
                  "description": "Verify GET and POST /api/tasks",
                  "status": "TO_DO",
                  "priority": "HIGH",
                  "assignee": "Bipanpreet Singh"
                }
                """;

        mockMvc.perform(post("/api/tasks")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNumber())
                .andExpect(jsonPath("$.title").value("Write Postman tests"))
                .andExpect(jsonPath("$.status").value("TO_DO"));
    }

    @Test
    void createTaskWithBlankTitleReturns400BadRequest() throws Exception {
        String payload = """
                {
                  "title": "",
                  "status": "TO_DO"
                }
                """;

        mockMvc.perform(post("/api/tasks")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400));
    }

    @Test
    void updateTaskStatusReturns200AndMovesColumn() throws Exception {
        mockMvc.perform(patch("/api/tasks/1/status")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"IN_PROGRESS\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("IN_PROGRESS"));
    }

    @Test
    void onlyAdminCanUpdateUserRoleAndRemoveUsers() throws Exception {
        mockMvc.perform(patch("/api/users/3/role")
                        .header("X-User-Role", "MANAGER")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"role\":\"ADMIN\"}"))
                .andExpect(status().isForbidden());

        mockMvc.perform(patch("/api/users/3/role")
                        .header("X-User-Role", "ADMIN")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"role\":\"MANAGER\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.role").value("MANAGER"));

        mockMvc.perform(delete("/api/users/5")
                        .header("X-User-Role", "EMPLOYEE"))
                .andExpect(status().isForbidden());

        mockMvc.perform(delete("/api/users/2")
                        .header("X-User-Role", "MANAGER"))
                .andExpect(status().isForbidden());

        mockMvc.perform(delete("/api/users/5")
                        .header("X-User-Role", "MANAGER"))
                .andExpect(status().isOk());

        String managerAddingManager = """
                {
                  "fullName": "Blocked Manager",
                  "email": "blockedmgr@worksphere.io",
                  "password": "Pass@123",
                  "role": "MANAGER",
                  "team": "Ops"
                }
                """;

        mockMvc.perform(post("/api/users")
                        .header("X-User-Role", "MANAGER")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(managerAddingManager))
                .andExpect(status().isForbidden());

        String managerAddingEmployee = """
                {
                  "fullName": "Ravi Kumar",
                  "email": "ravi@worksphere.io",
                  "password": "Ravi@123",
                  "role": "EMPLOYEE",
                  "team": "QA"
                }
                """;

        mockMvc.perform(post("/api/users")
                        .header("X-User-Role", "MANAGER")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(managerAddingEmployee))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.role").value("EMPLOYEE"));

        String nonWorkspaceSignup = """
                {
                  "fullName": "Outside User",
                  "email": "outside@gmail.com",
                  "password": "User@123",
                  "team": "Design"
                }
                """;

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(nonWorkspaceSignup))
                .andExpect(status().isBadRequest());

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"outside@gmail.com\",\"password\":\"User@123\"}"))
                .andExpect(status().isForbidden());

        String signupPayload = """
                {
                  "fullName": "Neha Joshi",
                  "email": "neha@worksphere.io",
                  "password": "Neha@789",
                  "team": "Design"
                }
                """;

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(signupPayload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.accountStatus").value("PENDING"))
                .andExpect(jsonPath("$.role").value("EMPLOYEE"));

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"neha@worksphere.io\",\"password\":\"Neha@789\"}"))
                .andExpect(status().isForbidden());

        mockMvc.perform(patch("/api/users/7/approval")
                        .header("X-User-Role", "EMPLOYEE")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"APPROVED\"}"))
                .andExpect(status().isForbidden());

        mockMvc.perform(patch("/api/users/7/approval")
                        .header("X-User-Role", "MANAGER")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"APPROVED\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.accountStatus").value("APPROVED"));

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"neha@worksphere.io\",\"password\":\"WrongPass\"}"))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"neha@worksphere.io\",\"password\":\"Neha@789\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.fullName").value("Neha Joshi"));

        mockMvc.perform(patch("/api/users/3/password")
                        .header("X-User-Role", "MANAGER")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"password\":\"Reset@999\"}"))
                .andExpect(status().isForbidden());

        mockMvc.perform(patch("/api/users/3/password")
                        .header("X-User-Role", "ADMIN")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"password\":\"Reset@999\"}"))
                .andExpect(status().isOk());

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"rohan@worksphere.io\",\"password\":\"Reset@999\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("rohan@worksphere.io"));

        mockMvc.perform(patch("/api/users/1/role")
                        .header("X-User-Role", "ADMIN")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"role\":\"MANAGER\"}"))
                .andExpect(status().isBadRequest());

        mockMvc.perform(patch("/api/users/3/role")
                        .header("X-User-Role", "ADMIN")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"role\":\"ADMIN\"}"))
                .andExpect(status().isOk());

        mockMvc.perform(patch("/api/users/1/role")
                        .header("X-User-Role", "ADMIN")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"role\":\"MANAGER\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.role").value("MANAGER"));
    }

    @Test
    void deleteTaskAndCompletedProjectRecordInHistory() throws Exception {
        mockMvc.perform(delete("/api/tasks/2")
                        .header("X-User-Role", "EMPLOYEE"))
                .andExpect(status().isForbidden());

        mockMvc.perform(delete("/api/tasks/2")
                        .header("X-User-Role", "MANAGER")
                        .header("X-User-Name", "Priya Sharma"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.deletedBy").value("Priya Sharma"));

        mockMvc.perform(delete("/api/projects/1")
                        .header("X-User-Role", "MANAGER"))
                .andExpect(status().isForbidden());

        mockMvc.perform(delete("/api/projects/4")
                        .header("X-User-Role", "MANAGER")
                        .header("X-User-Name", "Priya Sharma"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Database Architecture"));

        mockMvc.perform(get("/api/history"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.tasks[0].id").value(2))
                .andExpect(jsonPath("$.projects[0].id").value(4));

        mockMvc.perform(post("/api/history/tasks/1/restore")
                        .header("X-User-Role", "MANAGER"))
                .andExpect(status().isForbidden());

        mockMvc.perform(post("/api/history/tasks/1/restore")
                        .header("X-User-Role", "ADMIN"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("Write API specs"));

        mockMvc.perform(post("/api/history/projects/1/restore")
                        .header("X-User-Role", "ADMIN"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Database Architecture"));

        mockMvc.perform(patch("/api/auth/password")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"manager@worksphere.io\",\"currentPassword\":\"Wrong\",\"newPassword\":\"NewMgr@123\"}"))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(patch("/api/auth/password")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"manager@worksphere.io\",\"currentPassword\":\"Manager@202\",\"newPassword\":\"NewMgr@123\"}"))
                .andExpect(status().isOk());
    }

    @Test
    void onlyManagerCanCreateAndEditTeamsWhileAdminCanView() throws Exception {
        mockMvc.perform(get("/api/teams"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].name").value("Frontend Squad"));

        String newTeamPayload = """
                {
                  "name": "QA Automation",
                  "department": "Quality",
                  "memberEmails": ["rohan@worksphere.io", "sneha@worksphere.io"],
                  "leadEmail": "sneha@worksphere.io",
                  "assignedProjectId": 2,
                  "sharedBrief": "Run regression checks on every pull request."
                }
                """;

        mockMvc.perform(post("/api/teams")
                        .header("X-User-Role", "ADMIN")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(newTeamPayload))
                .andExpect(status().isForbidden());

        mockMvc.perform(post("/api/teams")
                        .header("X-User-Role", "EMPLOYEE")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(newTeamPayload))
                .andExpect(status().isForbidden());

        mockMvc.perform(post("/api/teams")
                        .header("X-User-Role", "MANAGER")
                        .header("X-User-Name", "Priya Sharma")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(newTeamPayload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name").value("QA Automation"))
                .andExpect(jsonPath("$.leadName").value("Sneha Kapoor"))
                .andExpect(jsonPath("$.assignedProjectName").value("Core Backend API"));
    }
}
