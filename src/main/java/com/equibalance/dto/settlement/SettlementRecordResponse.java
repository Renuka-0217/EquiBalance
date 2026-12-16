package com.equibalance.dto.settlement;

import com.equibalance.model.enums.SettlementStatus;

import java.math.BigDecimal;
import java.time.Instant;

public class SettlementRecordResponse {

    private final Long id;
    private final Long spaceId;
    private final Long payerId;
    private final String payerName;
    private final Long payeeId;
    private final String payeeName;
    private final BigDecimal amount;
    private final SettlementStatus status;
    private final Instant markedPaidAt;
    private final Instant confirmedAt;

    public SettlementRecordResponse(
            Long id,
            Long spaceId,
            Long payerId,
            String payerName,
            Long payeeId,
            String payeeName,
            BigDecimal amount,
            SettlementStatus status,
            Instant markedPaidAt,
            Instant confirmedAt
    ) {
        this.id = id;
        this.spaceId = spaceId;
        this.payerId = payerId;
        this.payerName = payerName;
        this.payeeId = payeeId;
        this.payeeName = payeeName;
        this.amount = amount;
        this.status = status;
        this.markedPaidAt = markedPaidAt;
        this.confirmedAt = confirmedAt;
    }

    public Long getId() {
        return id;
    }

    public Long getSpaceId() {
        return spaceId;
    }

    public Long getPayerId() {
        return payerId;
    }

    public String getPayerName() {
        return payerName;
    }

    public Long getPayeeId() {
        return payeeId;
    }

    public String getPayeeName() {
        return payeeName;
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public SettlementStatus getStatus() {
        return status;
    }

    public Instant getMarkedPaidAt() {
        return markedPaidAt;
    }

    public Instant getConfirmedAt() {
        return confirmedAt;
    }
}
