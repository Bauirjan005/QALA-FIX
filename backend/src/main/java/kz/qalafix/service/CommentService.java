package kz.qalafix.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import kz.qalafix.dto.CommentRequest;
import kz.qalafix.dto.CommentResponse;
import kz.qalafix.entity.Comment;
import kz.qalafix.entity.Report;
import kz.qalafix.entity.User;
import kz.qalafix.repository.CommentRepository;
import kz.qalafix.repository.ReportRepository;
import kz.qalafix.repository.UserRepository;

@Service
public class CommentService {

    private final CommentRepository commentRepository;
    private final ReportRepository reportRepository;
    private final UserRepository userRepository;

    public CommentService(CommentRepository commentRepository,
                          ReportRepository reportRepository,
                          UserRepository userRepository) {
        this.commentRepository = commentRepository;
        this.reportRepository = reportRepository;
        this.userRepository = userRepository;
    }

    public CommentResponse add(String email, boolean isAdmin, Long reportId, CommentRequest request) {
        String text = request.text() == null ? "" : request.text().trim();
        if (text.isEmpty() || text.length() > 2000) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Текст комментария обязателен и не длиннее 2000 символов");
        }

        boolean internal = Boolean.TRUE.equals(request.internal());
        if (internal && !isAdmin) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "Служебные комментарии может оставлять только администратор");
        }

        Report report = findReport(reportId);
        User author = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Пользователь не найден"));

        Comment comment = new Comment();
        comment.setReport(report);
        comment.setAuthor(author);
        comment.setText(text);
        comment.setInternal(internal);

        return toResponse(commentRepository.save(comment));
    }

    public List<CommentResponse> list(boolean isAdmin, Long reportId) {
        Report report = findReport(reportId);

        List<Comment> comments = isAdmin
                ? commentRepository.findByReportOrderByCreatedAtAsc(report)
                : commentRepository.findByReportAndInternalFalseOrderByCreatedAtAsc(report);

        return comments.stream().map(this::toResponse).toList();
    }

    private Report findReport(Long reportId) {
        return reportRepository.findById(reportId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Обращение не найдено"));
    }

    private CommentResponse toResponse(Comment c) {
        return new CommentResponse(
                c.getId(),
                c.getAuthor().getFullName(),
                c.getAuthor().getRole().name(),
                c.getText(),
                c.isInternal(),
                c.getCreatedAt());
    }
}