package com.equibalance.service.settlement;

import com.equibalance.domain.MemberBalance;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.List;

public class SmartSettlementEngine {

    public List<SettlementSuggestion> generateSuggestions(List<MemberBalance> balances) {
        List<PartyAmount> payers = new ArrayList<>();
        List<PartyAmount> receivers = new ArrayList<>();

        for (MemberBalance balance : balances) {
            BigDecimal net = balance.getNetBalance().setScale(2, RoundingMode.HALF_UP);
            int cmp = net.compareTo(BigDecimal.ZERO);

            if (cmp < 0) {
                payers.add(new PartyAmount(
                        balance.getMemberId(),
                        balance.getMemberName(),
                        net.abs()
                ));
            } else if (cmp > 0) {
                receivers.add(new PartyAmount(
                        balance.getMemberId(),
                        balance.getMemberName(),
                        net
                ));
            }
        }

        List<SettlementSuggestion> suggestions = new ArrayList<>();

        while (!payers.isEmpty() && !receivers.isEmpty()) {
            PartyAmount payer = payers.get(0);
            PartyAmount receiver = receivers.get(0);

            BigDecimal transferAmount = payer.getRemainingAmount().min(receiver.getRemainingAmount());
            transferAmount = transferAmount.setScale(2, RoundingMode.HALF_UP);

            String reason = payer.getMemberName()
                    + " owes " + payer.getRemainingAmount()
                    + " and " + receiver.getMemberName()
                    + " should receive " + receiver.getRemainingAmount();

            suggestions.add(new SettlementSuggestion(
                    payer.getMemberId(),
                    payer.getMemberName(),
                    receiver.getMemberId(),
                    receiver.getMemberName(),
                    transferAmount,
                    reason
            ));

            payer.subtractAmount(transferAmount);
            receiver.subtractAmount(transferAmount);

            if (payer.getRemainingAmount().compareTo(BigDecimal.ZERO) == 0) {
                payers.remove(0);
            }
            if (receiver.getRemainingAmount().compareTo(BigDecimal.ZERO) == 0) {
                receivers.remove(0);
            }
        }

        return suggestions;
    }
}
