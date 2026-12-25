package com.worksphere.api.repository;

import com.worksphere.api.model.DeletedProjectRecord;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface DeletedProjectRepository extends JpaRepository<DeletedProjectRecord, Long> {
    List<DeletedProjectRecord> findAllByOrderByDeletedAtDesc();
}
