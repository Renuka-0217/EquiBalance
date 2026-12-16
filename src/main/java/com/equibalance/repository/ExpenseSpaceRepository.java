package com.equibalance.repository;

import com.equibalance.model.entity.ExpenseSpace;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ExpenseSpaceRepository extends JpaRepository<ExpenseSpace, Long> {
    List<ExpenseSpace> findByCreatedById(Long userId);
}
