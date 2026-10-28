package kz.qalafix.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import kz.qalafix.dto.CommentRequest;
import kz.qalafix.dto.CommentResponse;
import kz.qalafix.service.CommentService;

@RestController
@RequestMapping("/api/v1/reports/{reportId}/comments")
public class CommentController {

    private final CommentService commentService;

    public CommentController(CommentService commentService) {
        this.commentService = commentService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CommentResponse add(@PathVariable Long reportId,
                               @RequestBody CommentRequest request,
                               Authentication authentication) {
        return commentService.add(authentication.getName(), isAdmin(authentication), reportId, request);
    }

    @GetMapping
    public List<CommentResponse> list(@PathVariable Long reportId, Authentication authentication) {
        return commentService.list(isAdmin(authentication), reportId);
    }

    private boolean isAdmin(Authentication authentication) {
        return authentication.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
    }
}