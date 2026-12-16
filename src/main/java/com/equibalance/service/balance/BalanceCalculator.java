package com.equibalance.service.balance;

import com.equibalance.domain.MemberBalance;
import com.equibalance.domain.SplitShare;
import com.equibalance.domain.TripExpense;
import com.equibalance.domain.TripMember;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class BalanceCalculator {

    public List<MemberBalance> calculateBalances(
            List<TripMember> members,
            List<TripExpense> expenses
    ) {
        Map<Long, MemberBalance> balanceMap = new HashMap<>();

        for (TripMember member : members) {
            balanceMap.put(member.getId(), new MemberBalance(member.getId(), member.getName()));
        }

        for (TripExpense expense : expenses) {
            MemberBalance payerBalance = balanceMap.get(expense.getPaidByMemberId());
            if (payerBalance == null) {
                throw new IllegalArgumentException(
                        "Payer ID " + expense.getPaidByMemberId() + " is not a member of this space"
                );
            }
            payerBalance.addPaid(expense.getTotalAmount());

            for (SplitShare share : expense.getShares()) {
                MemberBalance participantBalance = balanceMap.get(share.getMemberId());
                if (participantBalance == null) {
                    throw new IllegalArgumentException(
                            "Participant ID " + share.getMemberId() + " is not a member of this space"
                    );
                }
                participantBalance.addShare(share.getAmount());
            }
        }

        List<MemberBalance> result = new ArrayList<>();
        for (TripMember member : members) {
            result.add(balanceMap.get(member.getId()));
        }

        return result;
    }
}
