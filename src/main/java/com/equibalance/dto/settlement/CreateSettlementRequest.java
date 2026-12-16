package com.equibalance.dto.settlement;

import java.math.BigDecimal;

public class CreateSettlementRequest {

    private Long payeeUserId;
    private BigDecimal amount;

    public Long getPayeeUserId() {
        return payeeUserId;
    }

    public void setPayeeUserId(Long payeeUserId) {
        this.payeeUserId = payeeUserId;
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public void setAmount(BigDecimal amount) {
        this.amount = amount;
    }
}
