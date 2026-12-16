package com.equibalance.domain;

import java.math.BigDecimal;
import java.math.RoundingMode;

public class MemberBalance {

    private final Long memberId;
    private final String memberName;
    private BigDecimal totalPaid;
    private BigDecimal totalShare;
    private BigDecimal netBalance;

    public MemberBalance(Long memberId, String memberName) {
        this.memberId = memberId;
        this.memberName = memberName;
        this.totalPaid = BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        this.totalShare = BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        this.netBalance = BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
    }

    public void addPaid(BigDecimal amount) {
        this.totalPaid = this.totalPaid.add(amount).setScale(2, RoundingMode.HALF_UP);
        recalculateNet();
    }

    public void addShare(BigDecimal amount) {
        this.totalShare = this.totalShare.add(amount).setScale(2, RoundingMode.HALF_UP);
        recalculateNet();
    }

    private void recalculateNet() {
        this.netBalance = this.totalPaid.subtract(this.totalShare).setScale(2, RoundingMode.HALF_UP);
    }

    public Long getMemberId() {
        return memberId;
    }

    public String getMemberName() {
        return memberName;
    }

    public BigDecimal getTotalPaid() {
        return totalPaid;
    }

    public BigDecimal getTotalShare() {
        return totalShare;
    }

    public BigDecimal getNetBalance() {
        return netBalance;
    }
}
