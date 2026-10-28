package kz.qalafix.dto;

import java.time.LocalDateTime;

public record CommentResponse(
        Long id,
        String authorName,
        String authorRole,
        String text,
        boolean internal,
        LocalDateTime createdAt) {
}