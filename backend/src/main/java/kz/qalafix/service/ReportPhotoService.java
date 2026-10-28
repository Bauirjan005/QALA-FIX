package kz.qalafix.service;

import java.time.LocalDateTime;

import org.springframework.core.io.Resource;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import kz.qalafix.dto.ReportResponse;
import kz.qalafix.entity.Report;
import kz.qalafix.repository.ReportRepository;

@Service
public class ReportPhotoService {

    public record Photo(Resource resource, MediaType mediaType) {
    }

    private final ReportRepository reportRepository;
    private final PhotoStorageService photoStorageService;
    private final ReportService reportService;

    public ReportPhotoService(ReportRepository reportRepository,
                              PhotoStorageService photoStorageService,
                              ReportService reportService) {
        this.reportRepository = reportRepository;
        this.photoStorageService = photoStorageService;
        this.reportService = reportService;
    }

    public ReportResponse upload(String email, Long reportId, MultipartFile file) {
        Report report = findReport(reportId);

        if (!report.getAuthor().getEmail().equalsIgnoreCase(email)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "Загружать фото может только автор обращения");
        }

        String oldName = report.getPhotoFile();
        String newName = photoStorageService.save(file);

        report.setPhotoFile(newName);
        report.setUpdatedAt(LocalDateTime.now());
        try {
            reportRepository.save(report);
        } catch (RuntimeException e) {
            photoStorageService.delete(newName);
            throw e;
        }

        if (oldName != null) {
            photoStorageService.delete(oldName);
        }

        return reportService.getById(reportId);
    }

    public Photo get(Long reportId) {
        Report report = findReport(reportId);
        String name = report.getPhotoFile();

        if (name == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "У обращения нет фото");
        }
        return new Photo(photoStorageService.load(name), photoStorageService.mediaTypeOf(name));
    }

    private Report findReport(Long reportId) {
        return reportRepository.findById(reportId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Обращение не найдено"));
    }
}