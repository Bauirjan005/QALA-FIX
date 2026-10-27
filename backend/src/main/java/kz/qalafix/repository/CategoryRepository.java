package kz.qalafix.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import kz.qalafix.entity.Category;

public interface CategoryRepository extends JpaRepository<Category, Long> {

    List<Category> findByActiveTrueOrderByNameAsc();
}