package com.equibalance.dto.settlement;

import com.equibalance.service.settlement.SettlementSuggestion;

import java.math.BigDecimal;
import java.util.List;

public class SpaceDashboardSummaryResponse {

    private final Long spaceId;
    private final String spaceName;
    private final BigDecimal totalExpensesAmount;
    private final List<MemberBalanceResponse> balances;
    private final List<SettlementSuggestion> suggestedSettlements;
    private final List<SettlementRecordResponse> settlementHistory;

    public SpaceDashboardSummaryResponse(
            Long spaceId,
            String spaceName,
            BigDecimal totalExpensesAmount,
            List<MemberBalanceResponse> balances,
            List<SettlementSuggestion> suggestedSettlements,
            List<SettlementRecordResponse> settlementHistory
    ) {
        this.spaceId = spaceId;
        this.spaceName = spaceName;
        this.totalExpensesAmount = totalExpensesAmount;
        this.balances = balances;
        this.suggestedSettlements = suggestedSettlements;
        this.settlementHistory = settlementHistory;
    }

    public Long getSpaceId() {
        return spaceId;
    }

    public String getSpaceName() {
        return spaceName;
    }

    public BigDecimal getTotalExpensesAmount() {
        return totalExpensesAmount;
    }

    public List<MemberBalanceResponse> getBalances() {
        return balances;
    }

    public List<SettlementSuggestion> getSuggestedSettlements() {
        return suggestedSettlements;
    }

    public List<SettlementRecordResponse> getSettlementHistory() {
        return settlementHistory;
    }
}
