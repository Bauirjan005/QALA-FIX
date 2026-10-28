package kz.qalafix.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import kz.qalafix.entity.Comment;
import kz.qalafix.entity.Report;

public interface CommentRepository extends JpaRepository<Comment, Long> {

    List<Comment> findByReportOrderByCreatedAtAsc(Report report);

    List<Comment> findByReportAndInternalFalseOrderByCreatedAtAsc(Report report);
}