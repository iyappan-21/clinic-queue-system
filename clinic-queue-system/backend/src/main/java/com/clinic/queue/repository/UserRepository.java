package com.clinic.queue.repository;

import com.clinic.queue.entity.Role;
import com.clinic.queue.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByUsernameAndActiveTrue(String username);
    boolean existsByUsername(String username);
    List<User> findByRoleAndActiveTrueOrderByIdAsc(Role role);
    Optional<User> findByIdAndRoleAndActiveTrue(Long id, Role role);
}
