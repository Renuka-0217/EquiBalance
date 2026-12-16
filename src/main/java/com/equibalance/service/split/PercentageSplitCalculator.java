package com.equibalance.service.split;

import com.equibalance.domain.SplitShare;
import com.equibalance.domain.TripMember;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

public class PercentageSplitCalculator implements SplitCalculator {

    private static final BigDecimal HUNDRED = new BigDecimal("100.00");

    @Override
    public List<SplitShare> calculate(
            BigDecimal totalAmount,
            List<TripMember> participants,
            Map<Long, BigDecimal> memberInputs
    ) {
        if (totalAmount == null || totalAmount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("Total amount must be greater than zero");
        }
        if (participants == null || participants.isEmpty()) {
            throw new IllegalArgumentException("At least one participant is required");
        }
        if (memberInputs == null || memberInputs.isEmpty()) {
            throw new IllegalArgumentException("Percentage inputs are required");
        }

        BigDecimal totalPercentage = BigDecimal.ZERO;
        for (TripMember member : participants) {
            BigDecimal pct = memberInputs.get(member.getId());
            if (pct == null || pct.compareTo(BigDecimal.ZERO) < 0) {
                throw new IllegalArgumentException("Valid percentage is required for " + member.getName());
            }
            totalPercentage = totalPercentage.add(pct.setScale(2, RoundingMode.HALF_UP));
        }

        if (totalPercentage.compareTo(HUNDRED) != 0) {
            throw new IllegalArgumentException(
                    "Percentages must add up to 100.00%, but got " + totalPercentage + "%"
            );
        }

        List<SplitShare> shares = new ArrayList<>();
        BigDecimal allocatedSum = BigDecimal.ZERO;
        BigDecimal expectedTotal = totalAmount.setScale(2, RoundingMode.HALF_UP);

        for (int i = 0; i < participants.size(); i++) {
            TripMember member = participants.get(i);
            BigDecimal pct = memberInputs.get(member.getId()).setScale(2, RoundingMode.HALF_UP);
            BigDecimal shareAmount;

            if (i == participants.size() - 1) {
                shareAmount = expectedTotal.subtract(allocatedSum);
            } else {
                shareAmount = expectedTotal
                        .multiply(pct)
                        .divide(HUNDRED, 2, RoundingMode.HALF_UP);
                allocatedSum = allocatedSum.add(shareAmount);
            }

            shares.add(new SplitShare(member.getId(), member.getName(), shareAmount, pct));
        }

        return shares;
    }
}
