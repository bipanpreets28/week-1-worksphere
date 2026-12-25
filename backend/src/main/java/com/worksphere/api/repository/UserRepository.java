package com.worksphere.api.repository;

import com.worksphere.api.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    List<User> findAllByOrderByIdAsc();
    Optional<User> findByEmailIgnoreCase(String email);
    long countByRoleIgnoreCase(String role);
}
