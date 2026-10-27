package kz.qalafix.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import kz.qalafix.entity.User;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);
}