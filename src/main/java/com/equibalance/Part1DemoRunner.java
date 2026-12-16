
package com.equibalance;

import com.equibalance.domain.SplitShare;
import com.equibalance.domain.TripMember;
import com.equibalance.model.enums.SplitType;
import com.equibalance.service.split.SplitCalculator;
import com.equibalance.service.split.SplitCalculatorFactory;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

public class Part1DemoRunner {

    public static void main(String[] args) {
        TripMember riya = new TripMember(1L, "Riya", "riya@example.com");
        TripMember karan = new TripMember(2L, "Karan", "karan@example.com");
        TripMember neha = new TripMember(3L, "Neha", "neha@example.com");

        List<TripMember> group = List.of(riya, karan, neha);
        SplitCalculatorFactory factory = new SplitCalculatorFactory();

        SplitCalculator equalCalc = factory.getCalculator(SplitType.EQUAL);
        List<SplitShare> equalShares = equalCalc.calculate(new BigDecimal("100.00"), group, null);
        System.out.println("=== Equal Split of 100.00 ===");
        for (SplitShare share : equalShares) {
            System.out.println(share.getMemberName() + ": " + share.getAmount());
        }

        SplitCalculator pctCalc = factory.getCalculator(SplitType.PERCENTAGE);
        Map<Long, BigDecimal> pctMap = Map.of(
                1L, new BigDecimal("50"),
                2L, new BigDecimal("30"),
                3L, new BigDecimal("20")
        );
        List<SplitShare> pctShares = pctCalc.calculate(new BigDecimal("1000.00"), group, pctMap);
        System.out.println("=== Percentage Split of 1000.00 ===");
        for (SplitShare share : pctShares) {
            System.out.println(share.getMemberName() + " (" + share.getPercentage() + "%): " + share.getAmount());
        }
    }
}
