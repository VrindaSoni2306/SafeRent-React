
package com.saferent.repository;

import com.saferent.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
import java.util.List;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);

    long countByRole(User.Role role);

    List<User> findByRoleInOrderByCreatedAtDesc(List<User.Role> roles);
}
