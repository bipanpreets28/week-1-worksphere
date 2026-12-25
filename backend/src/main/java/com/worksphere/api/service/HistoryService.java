package com.worksphere.api.service;

import com.worksphere.api.model.DeletedProjectRecord;
import com.worksphere.api.model.DeletedTaskRecord;
import com.worksphere.api.model.Project;
import com.worksphere.api.model.Task;
import com.worksphere.api.repository.DeletedProjectRepository;
import com.worksphere.api.repository.DeletedTaskRepository;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.Map;

/**
 * Persists deleted tasks and deleted projects in PostgreSQL for the History view.
 */
@Service
public class HistoryService {

    private final DeletedTaskRepository deletedTaskRepository;
    private final DeletedProjectRepository deletedProjectRepository;

    public HistoryService(
            DeletedTaskRepository deletedTaskRepository,
            DeletedProjectRepository deletedProjectRepository
    ) {
        this.deletedTaskRepository = deletedTaskRepository;
        this.deletedProjectRepository = deletedProjectRepository;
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
}
