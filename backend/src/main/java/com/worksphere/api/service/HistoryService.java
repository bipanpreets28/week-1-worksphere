package com.worksphere.api.service;

import com.worksphere.api.model.DeletedProjectRecord;
import com.worksphere.api.model.DeletedTaskRecord;
import com.worksphere.api.model.Project;
import com.worksphere.api.model.Task;
import com.worksphere.api.repository.DeletedProjectRepository;
import com.worksphere.api.repository.DeletedTaskRepository;
import com.worksphere.api.repository.ProjectRepository;
import com.worksphere.api.repository.TaskRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Map;

/**
 * Persists and restores deleted tasks and deleted projects in PostgreSQL.
 */
@Service
public class HistoryService {

    private final DeletedTaskRepository deletedTaskRepository;
    private final DeletedProjectRepository deletedProjectRepository;
    private final TaskRepository taskRepository;
    private final ProjectRepository projectRepository;

    public HistoryService(
            DeletedTaskRepository deletedTaskRepository,
            DeletedProjectRepository deletedProjectRepository,
            TaskRepository taskRepository,
            ProjectRepository projectRepository
    ) {
        this.deletedTaskRepository = deletedTaskRepository;
        this.deletedProjectRepository = deletedProjectRepository;
        this.taskRepository = taskRepository;
        this.projectRepository = projectRepository;
    }

    public DeletedTaskRecord recordDeletedTask(Task task, String deletedBy) {
        DeletedTaskRecord record = new DeletedTaskRecord(task, deletedBy, Instant.now());
        return deletedTaskRepository.save(record);
    }

    public DeletedProjectRecord recordDeletedProject(Project project, String deletedBy) {
        DeletedProjectRecord record = new DeletedProjectRecord(project, deletedBy, Instant.now());
        return deletedProjectRepository.save(record);
    }

    public Map<String, Object> getHistory() {
        return Map.of(
                "tasks", deletedTaskRepository.findAllByOrderByDeletedAtDesc(),
                "projects", deletedProjectRepository.findAllByOrderByDeletedAtDesc()
        );
    }

    @Transactional
    public Task restoreTask(Long historyId) {
        DeletedTaskRecord record = deletedTaskRepository.findById(historyId)
                .orElseThrow(() -> new IllegalArgumentException("Deleted task history entry not found: " + historyId));

        Task restored = taskRepository.save(new Task(
                null,
                record.getTitle(),
                record.getDescription(),
                record.getStatus() == null ? "TO_DO" : record.getStatus(),
                record.getPriority() == null ? "MEDIUM" : record.getPriority(),
                record.getAssignee() == null ? "Unassigned" : record.getAssignee(),
                record.getProject() == null ? "WorkSphere UI" : record.getProject(),
                record.getDueDate(),
                Instant.now()
        ));
        deletedTaskRepository.delete(record);
        return restored;
    }

    @Transactional
    public Project restoreProject(Long historyId) {
        DeletedProjectRecord record = deletedProjectRepository.findById(historyId)
                .orElseThrow(() -> new IllegalArgumentException("Deleted project history entry not found: " + historyId));

        Project restored = projectRepository.save(new Project(
                null,
                record.getName(),
                record.getDescription(),
                record.getStatus() == null ? "ACTIVE" : record.getStatus(),
                record.getLead() == null ? "Priya Sharma" : record.getLead(),
                record.getTeam() == null ? "Engineering" : record.getTeam()
        ));
        deletedProjectRepository.delete(record);
        return restored;
    }
}
