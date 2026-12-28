package com.worksphere.api.service;

import com.worksphere.api.dto.WorkspaceTeamRequest;
import com.worksphere.api.model.Project;
import com.worksphere.api.model.User;
import com.worksphere.api.model.WorkspaceTeam;
import com.worksphere.api.repository.ProjectRepository;
import com.worksphere.api.repository.UserRepository;
import com.worksphere.api.repository.WorkspaceTeamRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

/**
 * Service managing Manager-created employee teams, leads, assigned projects, and shared briefs.
 */
@Service
public class WorkspaceTeamService {

    private final WorkspaceTeamRepository teamRepository;
    private final UserRepository userRepository;
    private final ProjectRepository projectRepository;

    public WorkspaceTeamService(
            WorkspaceTeamRepository teamRepository,
            UserRepository userRepository,
            ProjectRepository projectRepository
    ) {
        this.teamRepository = teamRepository;
        this.userRepository = userRepository;
        this.projectRepository = projectRepository;
    }

    public List<WorkspaceTeam> getAllTeams() {
        return teamRepository.findAllByOrderByIdAsc();
    }

    @Transactional
    public WorkspaceTeam createTeam(WorkspaceTeamRequest request, String createdBy) {
        WorkspaceTeam team = new WorkspaceTeam();
        applyRequest(team, request);
        team.setCreatedBy(createdBy);
        team.setCreatedAt(Instant.now());
        return teamRepository.save(team);
    }

    @Transactional
    public WorkspaceTeam updateTeam(Long id, WorkspaceTeamRequest request) {
        WorkspaceTeam team = teamRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Team not found with id: " + id));
        applyRequest(team, request);
        return teamRepository.save(team);
    }

    public void deleteTeam(Long id) {
        WorkspaceTeam team = teamRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Team not found with id: " + id));
        teamRepository.delete(team);
    }

    private void applyRequest(WorkspaceTeam team, WorkspaceTeamRequest request) {
        List<String> cleanEmails = request.getMemberEmails().stream()
                .map(e -> e.trim().toLowerCase())
                .filter(e -> !e.isEmpty())
                .distinct()
                .toList();

        if (cleanEmails.isEmpty()) {
            throw new IllegalArgumentException("Select at least one employee for the team.");
        }

        String cleanLeadEmail = request.getLeadEmail().trim().toLowerCase();
        if (!cleanEmails.contains(cleanLeadEmail)) {
            throw new IllegalArgumentException("The chosen team lead must be a member of the team.");
        }

        User leadUser = userRepository.findByEmailIgnoreCase(cleanLeadEmail)
                .orElseThrow(() -> new IllegalArgumentException("Selected team lead not found: " + cleanLeadEmail));

        for (String email : cleanEmails) {
            User member = userRepository.findByEmailIgnoreCase(email)
                    .orElseThrow(() -> new IllegalArgumentException("Team member not found: " + email));
            if (!"APPROVED".equalsIgnoreCase(member.getAccountStatus())) {
                throw new IllegalArgumentException("Only approved members can be added to a team: " + member.getFullName());
            }
        }

        Long projectId = request.getAssignedProjectId();
        String projectName = null;
        if (projectId != null) {
            Project project = projectRepository.findById(projectId)
                    .orElseThrow(() -> new IllegalArgumentException("Assigned project not found with id: " + projectId));
            projectName = project.getName();
            project.setTeam(request.getName().trim());
            projectRepository.save(project);
        }

        team.setName(request.getName().trim());
        team.setDepartment(request.getDepartment() == null || request.getDepartment().isBlank()
                ? "Engineering"
                : request.getDepartment().trim());
        team.setMemberEmails(cleanEmails);
        team.setLeadEmail(leadUser.getEmail());
        team.setLeadName(leadUser.getFullName());
        team.setAssignedProjectId(projectId);
        team.setAssignedProjectName(projectName);
        team.setSharedBrief(request.getSharedBrief() == null ? "" : request.getSharedBrief().trim());
    }
}
