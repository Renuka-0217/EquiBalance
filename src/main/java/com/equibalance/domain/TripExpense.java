package com.equibalance.domain;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

public class TripExpense {

    private final Long id;
    private final String title;
    private final BigDecimal totalAmount;
    private final Long paidByMemberId;
    private final List<SplitShare> shares;

    public TripExpense(
            Long id,
            String title,
            BigDecimal totalAmount,
            Long paidByMemberId,
            List<SplitShare> shares
    ) {
        if (title == null || title.isBlank()) {
            throw new IllegalArgumentException("Expense title cannot be empty");
        }
        if (totalAmount == null || totalAmount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("Expense total amount must be greater than zero");
        }
        if (paidByMemberId == null) {
            throw new IllegalArgumentException("Payer member ID cannot be null");
        }
        if (shares == null || shares.isEmpty()) {
            throw new IllegalArgumentException("Expense shares cannot be empty");
        }

        this.id = id;
        this.title = title;
        this.totalAmount = totalAmount;
        this.paidByMemberId = paidByMemberId;
        this.shares = new ArrayList<>(shares);
    }

    public Long getId() {
        return id;
    }

    public String getTitle() {
        return title;
    }

    public BigDecimal getTotalAmount() {
        return totalAmount;
    }

    public Long getPaidByMemberId() {
        return paidByMemberId;
    }

    public List<SplitShare> getShares() {
        return new ArrayList<>(shares);
    }
}
