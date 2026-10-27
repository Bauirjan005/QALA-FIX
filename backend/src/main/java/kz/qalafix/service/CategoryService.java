package kz.qalafix.service;

import java.util.List;

import org.springframework.stereotype.Service;

import kz.qalafix.dto.CategoryResponse;
import kz.qalafix.repository.CategoryRepository;

@Service
public class CategoryService {

    private final CategoryRepository categoryRepository;

    public CategoryService(CategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    public List<CategoryResponse> listActive() {
        return categoryRepository.findByActiveTrueOrderByNameAsc().stream()
                .map(c -> new CategoryResponse(c.getId(), c.getName()))
                .toList();
    }
}