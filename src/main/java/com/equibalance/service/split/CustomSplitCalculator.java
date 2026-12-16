package com.equibalance.service.split;

import com.equibalance.domain.SplitShare;
import com.equibalance.domain.TripMember;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

public class CustomSplitCalculator implements SplitCalculator {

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
            throw new IllegalArgumentException("Custom split amounts are required");
        }

        List<SplitShare> shares = new ArrayList<>();
        BigDecimal sum = BigDecimal.ZERO;

        for (TripMember member : participants) {
            BigDecimal rawAmount = memberInputs.get(member.getId());
            if (rawAmount == null || rawAmount.compareTo(BigDecimal.ZERO) < 0) {
                throw new IllegalArgumentException("Valid custom amount is required for " + member.getName());
            }

            BigDecimal roundedAmount = rawAmount.setScale(2, RoundingMode.HALF_UP);
            sum = sum.add(roundedAmount);
            shares.add(new SplitShare(member.getId(), member.getName(), roundedAmount, null));
        }

        BigDecimal expectedTotal = totalAmount.setScale(2, RoundingMode.HALF_UP);
        if (sum.compareTo(expectedTotal) != 0) {
            throw new IllegalArgumentException(
                    "Custom split sum (" + sum + ") must equal total amount (" + expectedTotal + ")"
            );
        }

        return shares;
    }
}
