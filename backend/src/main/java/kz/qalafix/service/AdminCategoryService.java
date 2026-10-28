package kz.qalafix.service;

import java.util.Comparator;
import java.util.List;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import kz.qalafix.dto.AdminCategoryResponse;
import kz.qalafix.dto.CategoryRequest;
import kz.qalafix.entity.Category;
import kz.qalafix.repository.CategoryRepository;

@Service
public class AdminCategoryService {

    private final CategoryRepository categoryRepository;

    public AdminCategoryService(CategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    public List<AdminCategoryResponse> listAll() {
        return categoryRepository.findAll().stream()
                .sorted(Comparator.comparing(Category::getName))
                .map(this::toResponse)
                .toList();
    }

    public AdminCategoryResponse create(CategoryRequest request) {
        String name = validName(request.name());
        ensureNameFree(name, null);

        Category category = new Category(name);
        try {
            return toResponse(categoryRepository.save(category));
        } catch (DataIntegrityViolationException e) {
            throw nameTaken();
        }
    }

    public AdminCategoryResponse update(Long id, CategoryRequest request) {
        if (request.name() == null && request.active() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Нечего менять: укажите name или active");
        }

        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Категория не найдена"));

        if (request.name() != null) {
            String name = validName(request.name());
            ensureNameFree(name, id);
            category.setName(name);
        }
        if (request.active() != null) {
            category.setActive(request.active());
        }

        try {
            return toResponse(categoryRepository.save(category));
        } catch (DataIntegrityViolationException e) {
            throw nameTaken();
        }
    }

    private String validName(String raw) {
        String name = raw == null ? "" : raw.trim();
        if (name.isEmpty() || name.length() > 100) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Название обязательно и не длиннее 100 символов");
        }
        return name;
    }

    private void ensureNameFree(String name, Long ownId) {
        boolean taken = categoryRepository.findAll().stream()
                .anyMatch(c -> c.getName().equalsIgnoreCase(name)
                        && (ownId == null || !c.getId().equals(ownId)));
        if (taken) {
            throw nameTaken();
        }
    }

    private ResponseStatusException nameTaken() {
        return new ResponseStatusException(HttpStatus.CONFLICT, "Категория с таким названием уже существует");
    }

    private AdminCategoryResponse toResponse(Category c) {
        return new AdminCategoryResponse(c.getId(), c.getName(), c.isActive());
    }
}