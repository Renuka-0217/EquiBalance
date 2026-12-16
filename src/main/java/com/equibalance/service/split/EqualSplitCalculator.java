package com.equibalance.service.split;

import com.equibalance.domain.SplitShare;
import com.equibalance.domain.TripMember;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

public class EqualSplitCalculator implements SplitCalculator {

    @Override
    public List<SplitShare> calculate(
            BigDecimal totalAmount,
            List<TripMember> participants,
            Map<Long, BigDecimal> memberInputs
    ) {
        validateBasicInputs(totalAmount, participants);

        int count = participants.size();
        BigDecimal memberCount = BigDecimal.valueOf(count);
        BigDecimal equalShare = totalAmount.divide(memberCount, 2, RoundingMode.HALF_UP);

        BigDecimal calculatedSum = equalShare.multiply(memberCount);
        BigDecimal difference = totalAmount.subtract(calculatedSum);

        List<SplitShare> shares = new ArrayList<>();

        for (int i = 0; i < count; i++) {
            TripMember member = participants.get(i);
            BigDecimal finalShare = equalShare;

            if (i == 0) {
                finalShare = finalShare.add(difference);
            }

            shares.add(new SplitShare(member.getId(), member.getName(), finalShare, null));
        }

        return shares;
    }

    private void validateBasicInputs(BigDecimal totalAmount, List<TripMember> participants) {
        if (totalAmount == null || totalAmount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("Total amount must be greater than zero");
        }
        if (participants == null || participants.isEmpty()) {
            throw new IllegalArgumentException("At least one participant is required");
        }
    }
}
