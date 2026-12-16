package com.equibalance;

import com.equibalance.domain.MemberBalance;
import com.equibalance.domain.SplitShare;
import com.equibalance.domain.TripExpense;
import com.equibalance.domain.TripMember;
import com.equibalance.model.enums.SplitType;
import com.equibalance.service.balance.BalanceCalculator;
import com.equibalance.service.split.SplitCalculator;
import com.equibalance.service.split.SplitCalculatorFactory;

import java.math.BigDecimal;
import java.util.List;

public class Part2DemoRunner {

    public static void main(String[] args) {
        TripMember riya = new TripMember(1L, "Riya", "riya@example.com");
        TripMember karan = new TripMember(2L, "Karan", "karan@example.com");
        TripMember neha = new TripMember(3L, "Neha", "neha@example.com");
        List<TripMember> members = List.of(riya, karan, neha);

        SplitCalculatorFactory factory = new SplitCalculatorFactory();
        SplitCalculator equalCalc = factory.getCalculator(SplitType.EQUAL);

        List<SplitShare> lunchShares = equalCalc.calculate(new BigDecimal("900.00"), members, null);
        TripExpense lunch = new TripExpense(101L, "Beach Shack Lunch", new BigDecimal("900.00"), 1L, lunchShares);

        List<SplitShare> cabShares = equalCalc.calculate(new BigDecimal("300.00"), members, null);
        TripExpense cab = new TripExpense(102L, "Auto Ride", new BigDecimal("300.00"), 2L, cabShares);

        BalanceCalculator balanceCalculator = new BalanceCalculator();
        List<MemberBalance> balances = balanceCalculator.calculateBalances(members, List.of(lunch, cab));

        for (MemberBalance b : balances) {
            System.out.println(
                    b.getMemberName()
                            + " | Paid: " + b.getTotalPaid()
                            + " | Share: " + b.getTotalShare()
                            + " | Net: " + b.getNetBalance()
            );
        }
    }
}
