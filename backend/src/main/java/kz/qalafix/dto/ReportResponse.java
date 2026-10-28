package kz.qalafix.dto;

import java.time.LocalDateTime;

public record ReportResponse(
        Long id,
        String title,
        String description,
        Long categoryId,
        String categoryName,
        String authorName,
        double latitude,
        double longitude,
        String status,
        LocalDateTime createdAt,
        long votes,
        boolean hasPhoto) {
}