package kz.qalafix.service;

import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.Map;

import org.springframework.stereotype.Service;

import kz.qalafix.dto.StatsResponse;
import kz.qalafix.entity.Category;
import kz.qalafix.entity.ReportStatus;
import kz.qalafix.repository.CategoryRepository;
import kz.qalafix.repository.ReportRepository;

@Service
public class AdminStatsService {

    private final ReportRepository reportRepository;
    private final CategoryRepository categoryRepository;

    public AdminStatsService(ReportRepository reportRepository, CategoryRepository categoryRepository) {
        this.reportRepository = reportRepository;
        this.categoryRepository = categoryRepository;
    }

    public StatsResponse getStats() {
        long total = reportRepository.count();

        Map<String, Long> byStatus = new LinkedHashMap<>();
        for (ReportStatus status : ReportStatus.values()) {
            byStatus.put(status.name(), reportRepository.countByStatus(status));
        }

        Map<String, Long> byCategory = new LinkedHashMap<>();
        categoryRepository.findAll().stream()
                .sorted(Comparator.comparing(Category::getName))
                .forEach(c -> byCategory.put(c.getName(), reportRepository.countByCategory(c)));

        long resolved = byStatus.get(ReportStatus.RESOLVED.name());
        double percent = total == 0 ? 0.0 : Math.round(resolved * 1000.0 / total) / 10.0;

        return new StatsResponse(total, resolved, percent, byStatus, byCategory);
    }
}