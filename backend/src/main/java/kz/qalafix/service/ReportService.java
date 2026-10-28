package kz.qalafix.service;

import org.springframework.http.HttpStatus;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeParseException;
import java.util.List;
import kz.qalafix.entity.ReportStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import kz.qalafix.dto.CreateReportRequest;
import kz.qalafix.dto.ReportResponse;
import kz.qalafix.entity.Category;
import kz.qalafix.entity.Report;
import kz.qalafix.entity.User;
import kz.qalafix.repository.CategoryRepository;
import kz.qalafix.repository.ReportRepository;
import kz.qalafix.repository.UserRepository;
import kz.qalafix.repository.VoteRepository;

@Service
public class ReportService {

    private final ReportRepository reportRepository;
    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final VoteRepository voteRepository;

    public ReportService(ReportRepository reportRepository,
                         UserRepository userRepository,
                         CategoryRepository categoryRepository,
                         VoteRepository voteRepository) {
        this.reportRepository = reportRepository;
        this.userRepository = userRepository;
        this.categoryRepository = categoryRepository;
        this.voteRepository = voteRepository;
    }

    public ReportResponse create(String authorEmail, CreateReportRequest request) {
        String title = request.title() == null ? "" : request.title().trim();
        String description = request.description() == null ? "" : request.description().trim();

        if (title.isEmpty() || title.length() > 200) {
            throw badRequest("Заголовок обязателен и не длиннее 200 символов");
        }
        if (description.isEmpty() || description.length() > 2000) {
            throw badRequest("Описание обязательно и не длиннее 2000 символов");
        }
        if (request.latitude() == null || request.longitude() == null
                || request.latitude() < -90 || request.latitude() > 90
                || request.longitude() < -180 || request.longitude() > 180) {
            throw badRequest("Некорректные координаты");
        }
        if (request.categoryId() == null) {
            throw badRequest("Не указана категория");
        }

        User author = userRepository.findByEmail(authorEmail)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Пользователь не найден"));

        Category category = categoryRepository.findById(request.categoryId())
                .filter(Category::isActive)
                .orElseThrow(() -> badRequest("Категория не найдена"));

        Report report = new Report();
        report.setAuthor(author);
        report.setCategory(category);
        report.setTitle(title);
        report.setDescription(description);
        report.setLatitude(request.latitude());
        report.setLongitude(request.longitude());

        return toResponse(reportRepository.save(report));
    }

    private ReportResponse toResponse(Report report) {
        return new ReportResponse(
                report.getId(),
                report.getTitle(),
                report.getDescription(),
                report.getCategory().getId(),
                report.getCategory().getName(),
                report.getAuthor().getFullName(),
                report.getLatitude(),
                report.getLongitude(),
                report.getStatus().name(),
                report.getCreatedAt(),
                voteRepository.countByReport(report),
                report.getPhotoFile() != null);
    }

    private ResponseStatusException badRequest(String message) {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, message);
    }

    public List<ReportResponse> listAll() {
        return reportRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(this::toResponse)
                .toList();
    }

    public List<ReportResponse> listMine(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Пользователь не найден"));

        return reportRepository.findByAuthorOrderByCreatedAtDesc(user).stream()
                .map(this::toResponse)
                .toList();
    }

    public ReportResponse getById(Long id) {
        return reportRepository.findById(id)
                .map(this::toResponse)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Обращение не найдено"));
    }

    public List<ReportResponse> search(Long categoryId, String status, String from, String to) {
        ReportStatus parsedStatus = null;
        if (status != null && !status.isBlank()) {
            try {
                parsedStatus = ReportStatus.valueOf(status.trim().toUpperCase());
            } catch (IllegalArgumentException e) {
                throw badRequest("Неизвестный статус. Допустимые: NEW, IN_REVIEW, IN_PROGRESS, RESOLVED, REJECTED");
            }
        }

        LocalDateTime fromTime = null;
        LocalDateTime toTime = null;
        try {
            if (from != null && !from.isBlank()) {
                fromTime = LocalDate.parse(from.trim()).atStartOfDay();
            }
            if (to != null && !to.isBlank()) {
                toTime = LocalDate.parse(to.trim()).plusDays(1).atStartOfDay();
            }
        } catch (DateTimeParseException e) {
            throw badRequest("Дата должна быть в формате ГГГГ-ММ-ДД");
        }

        return reportRepository.search(categoryId, parsedStatus, fromTime, toTime).stream()
                .map(this::toResponse)
                .toList();
    }
}