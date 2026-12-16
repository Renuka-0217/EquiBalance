package com.equibalance.domain;

import java.math.BigDecimal;

public class SplitShare {

    private final Long memberId;
    private final String memberName;
    private final BigDecimal amount;
    private final BigDecimal percentage;

    public SplitShare(Long memberId, String memberName, BigDecimal amount, BigDecimal percentage) {
        this.memberId = memberId;
        this.memberName = memberName;
        this.amount = amount;
        this.percentage = percentage;
    }

    public Long getMemberId() {
        return memberId;
    }

    public String getMemberName() {
        return memberName;
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public BigDecimal getPercentage() {
        return percentage;
    }
}
