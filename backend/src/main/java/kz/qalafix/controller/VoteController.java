package kz.qalafix.controller;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import kz.qalafix.dto.VoteResponse;
import kz.qalafix.service.VoteService;

@RestController
@RequestMapping("/api/v1/reports/{reportId}/votes")
public class VoteController {

    private final VoteService voteService;

    public VoteController(VoteService voteService) {
        this.voteService = voteService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public VoteResponse vote(@PathVariable Long reportId, Authentication authentication) {
        return voteService.vote(authentication.getName(), reportId);
    }

    @DeleteMapping
    public VoteResponse unvote(@PathVariable Long reportId, Authentication authentication) {
        return voteService.unvote(authentication.getName(), reportId);
    }
}