package com.equibalance.dto.settlement;

import java.math.BigDecimal;

public class MemberBalanceResponse {

    private final Long userId;
    private final String fullName;
    private final BigDecimal totalPaid;
    private final BigDecimal totalShare;
    private final BigDecimal settlementsSent;
    private final BigDecimal settlementsReceived;
    private final BigDecimal netBalance;

    public MemberBalanceResponse(
            Long userId,
            String fullName,
            BigDecimal totalPaid,
            BigDecimal totalShare,
            BigDecimal settlementsSent,
            BigDecimal settlementsReceived,
            BigDecimal netBalance
    ) {
        this.userId = userId;
        this.fullName = fullName;
        this.totalPaid = totalPaid;
        this.totalShare = totalShare;
        this.settlementsSent = settlementsSent;
        this.settlementsReceived = settlementsReceived;
        this.netBalance = netBalance;
    }

    public Long getUserId() {
        return userId;
    }

    public String getFullName() {
        return fullName;
    }

    public BigDecimal getTotalPaid() {
        return totalPaid;
    }

    public BigDecimal getTotalShare() {
        return totalShare;
    }

    public BigDecimal getSettlementsSent() {
        return settlementsSent;
    }

    public BigDecimal getSettlementsReceived() {
        return settlementsReceived;
    }

    public BigDecimal getNetBalance() {
        return netBalance;
    }
}

