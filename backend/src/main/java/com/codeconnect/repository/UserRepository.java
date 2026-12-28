package com.codeconnect.repository;

import com.codeconnect.entity.User;
import com.codeconnect.enums.UserRole;
import com.codeconnect.enums.UserStatus;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmailIgnoreCase(String email);
    boolean existsByEmailIgnoreCase(String email);
    boolean existsByEmployeeIdIgnoreCase(String employeeId);
    List<User> findByTeamIgnoreCaseOrderByNameAsc(String team);
    long countByStatus(UserStatus status);
    long countByRole(UserRole role);
    long countByTeamIgnoreCase(String team);
    long countByTeamIgnoreCaseAndStatus(String team, UserStatus status);
}
