package kz.qalafix.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import kz.qalafix.entity.ReportStatus;
import kz.qalafix.entity.Category;
import kz.qalafix.entity.User;

import kz.qalafix.entity.Report;

public interface ReportRepository extends JpaRepository<Report, Long> {

    List<Report> findAllByOrderByCreatedAtDesc();

    List<Report> findByAuthorOrderByCreatedAtDesc(User author);

    @Query("select r from Report r "
            + "where (:categoryId is null or r.category.id = :categoryId) "
            + "and (:status is null or r.status = :status) "
            + "and (:fromTime is null or r.createdAt >= :fromTime) "
            + "and (:toTime is null or r.createdAt < :toTime) "
            + "order by r.createdAt desc")
    List<Report> search(@Param("categoryId") Long categoryId,
                        @Param("status") ReportStatus status,
                        @Param("fromTime") LocalDateTime fromTime,
                        @Param("toTime") LocalDateTime toTime);

    long countByStatus(ReportStatus status);

    long countByCategory(Category category);
}