package kz.qalafix.dto;

import java.util.Map;

public record StatsResponse(
        long total,
        long resolved,
        double resolvedPercent,
        Map<String, Long> byStatus,
        Map<String, Long> byCategory) {
}