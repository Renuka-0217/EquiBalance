package com.equibalance.service.split;

import com.equibalance.domain.SplitShare;
import com.equibalance.domain.TripMember;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

public interface SplitCalculator {

    List<SplitShare> calculate(
            BigDecimal totalAmount,
            List<TripMember> participants,
            Map<Long, BigDecimal> memberInputs
    );
}
