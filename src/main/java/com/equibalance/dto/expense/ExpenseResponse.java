package com.equibalance.dto.expense;

import com.equibalance.model.enums.SplitType;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public class ExpenseResponse {

    private final Long id;
    private final Long spaceId;
    private final String title;
    private final String description;
    private final BigDecimal totalAmount;
    private final Long paidByUserId;
    private final String paidByName;
    private final SplitType splitType;
    private final String category;
    private final LocalDate expenseDate;
    private final List<ExpenseSplitResponse> splits;

    public ExpenseResponse(
            Long id,
            Long spaceId,
            String title,
            String description,
            BigDecimal totalAmount,
            Long paidByUserId,
            String paidByName,
            SplitType splitType,
            String category,
            LocalDate expenseDate,
            List<ExpenseSplitResponse> splits
    ) {
        this.id = id;
        this.spaceId = spaceId;
        this.title = title;
        this.description = description;
        this.totalAmount = totalAmount;
        this.paidByUserId = paidByUserId;
        this.paidByName = paidByName;
        this.splitType = splitType;
        this.category = category;
        this.expenseDate = expenseDate;
        this.splits = splits;
    }

    public Long getId() {
        return id;
    }

    public Long getSpaceId() {
        return spaceId;
    }

    public String getTitle() {
        return title;
    }

    public String getDescription() {
        return description;
    }

    public BigDecimal getTotalAmount() {
        return totalAmount;
    }

    public Long getPaidByUserId() {
        return paidByUserId;
    }

    public String getPaidByName() {
        return paidByName;
    }

    public SplitType getSplitType() {
        return splitType;
    }

    public String getCategory() {
        return category;
    }

    public LocalDate getExpenseDate() {
        return expenseDate;
    }

    public List<ExpenseSplitResponse> getSplits() {
        return splits;
    }
}
