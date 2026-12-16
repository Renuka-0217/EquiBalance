package com.equibalance.service.settlement;

import java.math.BigDecimal;

public class SettlementSuggestion {

    private final Long fromMemberId;
    private final String fromMemberName;
    private final Long toMemberId;
    private final String toMemberName;
    private final BigDecimal amount;
    private final String reason;

    public SettlementSuggestion(
            Long fromMemberId,
            String fromMemberName,
            Long toMemberId,
            String toMemberName,
            BigDecimal amount,
            String reason
    ) {
        this.fromMemberId = fromMemberId;
        this.fromMemberName = fromMemberName;
        this.toMemberId = toMemberId;
        this.toMemberName = toMemberName;
        this.amount = amount;
        this.reason = reason;
    }

    public Long getFromMemberId() {
        return fromMemberId;
    }

    public String getFromMemberName() {
        return fromMemberName;
    }

    public Long getToMemberId() {
        return toMemberId;
    }

    public String getToMemberName() {
        return toMemberName;
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public String getReason() {
        return reason;
    }
}
