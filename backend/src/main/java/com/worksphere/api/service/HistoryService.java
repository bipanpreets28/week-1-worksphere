package com.worksphere.api.service;

import com.worksphere.api.model.DeletedProjectRecord;
import com.worksphere.api.model.DeletedTaskRecord;
import com.worksphere.api.model.Project;
import com.worksphere.api.model.Task;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CopyOnWriteArrayList;

/**
 * Stores deleted tasks and deleted projects for the History view.
 */
@Service
public class HistoryService {

    private final List<DeletedTaskRecord> deletedTasks = new CopyOnWriteArrayList<>();
    private final List<DeletedProjectRecord> deletedProjects = new CopyOnWriteArrayList<>();

    public DeletedTaskRecord recordDeletedTask(Task task, String deletedBy) {
        DeletedTaskRecord record = new DeletedTaskRecord(task, deletedBy, Instant.now());
        deletedTasks.add(0, record);
        return record;
    }

    public DeletedProjectRecord recordDeletedProject(Project project, String deletedBy) {
        DeletedProjectRecord record = new DeletedProjectRecord(project, deletedBy, Instant.now());
        deletedProjects.add(0, record);
        return record;
    }

    public Map<String, Object> getHistory() {
        return Map.of(
                "tasks", List.copyOf(deletedTasks),
                "projects", List.copyOf(deletedProjects)
        );
    }
}
