package kz.qalafix.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import kz.qalafix.dto.AdminCategoryResponse;
import kz.qalafix.dto.CategoryRequest;
import kz.qalafix.service.AdminCategoryService;

@RestController
@RequestMapping("/api/v1/admin/categories")
public class AdminCategoryController {

    private final AdminCategoryService adminCategoryService;

    public AdminCategoryController(AdminCategoryService adminCategoryService) {
        this.adminCategoryService = adminCategoryService;
    }

    @GetMapping
    public List<AdminCategoryResponse> list() {
        return adminCategoryService.listAll();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public AdminCategoryResponse create(@RequestBody CategoryRequest request) {
        return adminCategoryService.create(request);
    }

    @PatchMapping("/{id}")
    public AdminCategoryResponse update(@PathVariable Long id, @RequestBody CategoryRequest request) {
        return adminCategoryService.update(id, request);
    }
}