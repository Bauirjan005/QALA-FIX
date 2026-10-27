package kz.qalafix.service;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import kz.qalafix.dto.VoteResponse;
import kz.qalafix.entity.Report;
import kz.qalafix.entity.User;
import kz.qalafix.entity.Vote;
import kz.qalafix.repository.ReportRepository;
import kz.qalafix.repository.UserRepository;
import kz.qalafix.repository.VoteRepository;

@Service
public class VoteService {

    private final VoteRepository voteRepository;
    private final ReportRepository reportRepository;
    private final UserRepository userRepository;

    public VoteService(VoteRepository voteRepository,
                       ReportRepository reportRepository,
                       UserRepository userRepository) {
        this.voteRepository = voteRepository;
        this.reportRepository = reportRepository;
        this.userRepository = userRepository;
    }

    public VoteResponse vote(String email, Long reportId) {
        User user = findUser(email);
        Report report = findReport(reportId);

        if (voteRepository.findByReportAndUser(report, user).isPresent()) {
            throw alreadyVoted();
        }

        try {
            voteRepository.save(new Vote(report, user));
        } catch (DataIntegrityViolationException e) {
            throw alreadyVoted();
        }

        return new VoteResponse(report.getId(), voteRepository.countByReport(report));
    }

    public VoteResponse unvote(String email, Long reportId) {
        User user = findUser(email);
        Report report = findReport(reportId);

        Vote vote = voteRepository.findByReportAndUser(report, user)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Вы не голосовали за это обращение"));

        voteRepository.delete(vote);

        return new VoteResponse(report.getId(), voteRepository.countByReport(report));
    }

    private User findUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Пользователь не найден"));
    }

    private Report findReport(Long reportId) {
        return reportRepository.findById(reportId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Обращение не найдено"));
    }

    private ResponseStatusException alreadyVoted() {
        return new ResponseStatusException(HttpStatus.CONFLICT, "Вы уже голосовали за это обращение");
    }
}