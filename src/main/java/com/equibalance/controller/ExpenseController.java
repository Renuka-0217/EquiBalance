package com.equibalance.controller;

import com.equibalance.dto.expense.CreateExpenseRequest;
import com.equibalance.dto.expense.ExpenseResponse;
import com.equibalance.service.expense.ExpenseManagementService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/spaces/{spaceId}/expenses")
public class ExpenseController {

    private final ExpenseManagementService expenseService;

    public ExpenseController(ExpenseManagementService expenseService) {
        this.expenseService = expenseService;
    }

    @PostMapping
    public ResponseEntity<ExpenseResponse> createExpense(
            Authentication authentication,
            @PathVariable Long spaceId,
            @RequestBody CreateExpenseRequest request
    ) {
        ExpenseResponse response = expenseService.createExpense(authentication.getName(), spaceId, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping
    public ResponseEntity<List<ExpenseResponse>> getExpenses(
            Authentication authentication,
            @PathVariable Long spaceId
    ) {
        return ResponseEntity.ok(expenseService.getSpaceExpenses(authentication.getName(), spaceId));
    }

    @PutMapping("/{expenseId}")
    public ResponseEntity<ExpenseResponse> updateExpense(
            Authentication authentication,
            @PathVariable Long spaceId,
            @PathVariable Long expenseId,
            @RequestBody CreateExpenseRequest request
    ) {
        return ResponseEntity.ok(
                expenseService.updateExpense(authentication.getName(), spaceId, expenseId, request)
        );
    }

    @DeleteMapping("/{expenseId}")
    public ResponseEntity<Void> deleteExpense(
            Authentication authentication,
            @PathVariable Long spaceId,
            @PathVariable Long expenseId
    ) {
        expenseService.deleteExpense(authentication.getName(), spaceId, expenseId);
        return ResponseEntity.noContent().build();
    }
}
