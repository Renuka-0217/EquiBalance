package com.equibalance.service.settlement;

import java.math.BigDecimal;

public class PartyAmount {

    private final Long memberId;
    private final String memberName;
    private BigDecimal remainingAmount;

    public PartyAmount(Long memberId, String memberName, BigDecimal remainingAmount) {
        this.memberId = memberId;
        this.memberName = memberName;
        this.remainingAmount = remainingAmount;
    }

    public Long getMemberId() {
        return memberId;
    }

    public String getMemberName() {
        return memberName;
    }

    public BigDecimal getRemainingAmount() {
        return remainingAmount;
    }

    public void subtractAmount(BigDecimal amount) {
        this.remainingAmount = this.remainingAmount.subtract(amount);
    }
}
