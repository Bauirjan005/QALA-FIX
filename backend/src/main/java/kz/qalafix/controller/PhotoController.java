package kz.qalafix.controller;

import org.springframework.core.io.Resource;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import kz.qalafix.dto.ReportResponse;
import kz.qalafix.service.ReportPhotoService;

@RestController
@RequestMapping("/api/v1/reports/{id}/photo")
public class PhotoController {

    private final ReportPhotoService reportPhotoService;

    public PhotoController(ReportPhotoService reportPhotoService) {
        this.reportPhotoService = reportPhotoService;
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ReportResponse upload(@PathVariable Long id,
                                 @RequestParam("file") MultipartFile file,
                                 Authentication authentication) {
        return reportPhotoService.upload(authentication.getName(), id, file);
    }

    @GetMapping
    public ResponseEntity<Resource> get(@PathVariable Long id) {
        ReportPhotoService.Photo photo = reportPhotoService.get(id);
        return ResponseEntity.ok()
                .contentType(photo.mediaType())
                .header("X-Content-Type-Options", "nosniff")
                .body(photo.resource());
    }
}