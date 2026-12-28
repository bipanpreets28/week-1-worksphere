package com.worksphere.api.repository;

import com.worksphere.api.model.WorkspaceTeam;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface WorkspaceTeamRepository extends JpaRepository<WorkspaceTeam, Long> {
    List<WorkspaceTeam> findAllByOrderByIdAsc();
}
