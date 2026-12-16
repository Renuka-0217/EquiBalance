package com.equibalance.dto.expense;

import java.math.BigDecimal;

public class ExpenseSplitResponse {

    private final Long userId;
    private final String fullName;
    private final BigDecimal shareAmount;
    private final BigDecimal percentage;

    public ExpenseSplitResponse(Long userId, String fullName, BigDecimal shareAmount, BigDecimal percentage) {
        this.userId = userId;
        this.fullName = fullName;
        this.shareAmount = shareAmount;
        this.percentage = percentage;
    }

    public Long getUserId() {
        return userId;
    }

    public String getFullName() {
        return fullName;
    }

    public BigDecimal getShareAmount() {
        return shareAmount;
    }

    public BigDecimal getPercentage() {
        return percentage;
    }
}

