package kz.qalafix.service;

import java.time.LocalDateTime;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import kz.qalafix.dto.ReportResponse;
import kz.qalafix.entity.Report;
import kz.qalafix.entity.ReportStatus;
import kz.qalafix.repository.ReportRepository;

@Service
public class AdminReportService {

    private final ReportRepository reportRepository;
    private final ReportService reportService;

    public AdminReportService(ReportRepository reportRepository, ReportService reportService) {
        this.reportRepository = reportRepository;
        this.reportService = reportService;
    }

    public ReportResponse changeStatus(Long id, String statusText) {
        if (statusText == null || statusText.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Не указан статус");
        }

        ReportStatus newStatus;
        try {
            newStatus = ReportStatus.valueOf(statusText.trim().toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Неизвестный статус. Допустимые: NEW, IN_REVIEW, IN_PROGRESS, RESOLVED, REJECTED");
        }

        Report report = reportRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Обращение не найдено"));

        report.setStatus(newStatus);
        report.setUpdatedAt(LocalDateTime.now());
        reportRepository.save(report);

        return reportService.getById(id);
    }
}