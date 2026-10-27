package kz.qalafix.config;

import java.util.List;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import kz.qalafix.entity.Category;
import kz.qalafix.repository.CategoryRepository;

@Component
public class DataInitializer implements CommandLineRunner {

    private final CategoryRepository categoryRepository;

    public DataInitializer(CategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    @Override
    public void run(String... args) {
        if (categoryRepository.count() > 0) {
            return;
        }

        categoryRepository.saveAll(List.of(
                new Category("Дороги и ямы"),
                new Category("Уличное освещение"),
                new Category("Мусор и контейнеры"),
                new Category("Стихийные свалки"),
                new Category("Тротуары"),
                new Category("Общественные пространства")
        ));
    }
}