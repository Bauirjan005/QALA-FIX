package kz.qalafix.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import kz.qalafix.entity.Report;
import kz.qalafix.entity.User;
import kz.qalafix.entity.Vote;

public interface VoteRepository extends JpaRepository<Vote, Long> {

    Optional<Vote> findByReportAndUser(Report report, User user);

    long countByReport(Report report);
}