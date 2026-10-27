package kz.qalafix.controller;

import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import kz.qalafix.dto.ReportResponse;
import kz.qalafix.dto.UpdateStatusRequest;
import kz.qalafix.service.AdminReportService;

@RestController
@RequestMapping("/api/v1/admin/reports")
public class AdminReportController {

    private final AdminReportService adminReportService;

    public AdminReportController(AdminReportService adminReportService) {
        this.adminReportService = adminReportService;
    }

    @PatchMapping("/{id}/status")
    public ReportResponse changeStatus(@PathVariable Long id, @RequestBody UpdateStatusRequest request) {
        return adminReportService.changeStatus(id, request.status());
    }
}