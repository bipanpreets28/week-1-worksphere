package com.worksphere.api.repository;

import com.worksphere.api.model.DeletedTaskRecord;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface DeletedTaskRepository extends JpaRepository<DeletedTaskRecord, Long> {
    List<DeletedTaskRecord> findAllByOrderByDeletedAtDesc();
}
