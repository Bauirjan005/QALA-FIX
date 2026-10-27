package kz.qalafix.dto;

public record CreateReportRequest(
        String title,
        String description,
        Long categoryId,
        Double latitude,
        Double longitude) {
}