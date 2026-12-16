package com.equibalance.repository;

import com.equibalance.model.entity.Expense;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ExpenseRepository extends JpaRepository<Expense, Long> {
    List<Expense> findBySpaceIdOrderByExpenseDateDescIdDesc(Long spaceId);
}

