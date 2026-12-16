package com.equibalance.controller;

import com.equibalance.dto.settlement.CreateSettlementRequest;
import com.equibalance.dto.settlement.SettlementRecordResponse;
import com.equibalance.dto.settlement.SpaceDashboardSummaryResponse;
import com.equibalance.service.settlement.BalanceAndSettlementService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/spaces/{spaceId}/settlements")
public class BalanceSettlementController {

    private final BalanceAndSettlementService service;

    public BalanceSettlementController(BalanceAndSettlementService service) {
        this.service = service;
    }

    @GetMapping("/summary")
    public ResponseEntity<SpaceDashboardSummaryResponse> getSummary(
            Authentication authentication,
            @PathVariable Long spaceId
    ) {
        return ResponseEntity.ok(service.getSpaceSummary(authentication.getName(), spaceId));
    }

    @PostMapping("/mark-paid")
    public ResponseEntity<SettlementRecordResponse> markPaid(
            Authentication authentication,
            @PathVariable Long spaceId,
            @RequestBody CreateSettlementRequest request
    ) {
        SettlementRecordResponse response = service.markSettlementPaid(
                authentication.getName(),
                spaceId,
                request
        );
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping("/{settlementId}/confirm")
    public ResponseEntity<SettlementRecordResponse> confirm(
            Authentication authentication,
            @PathVariable Long spaceId,
            @PathVariable Long settlementId
    ) {
        return ResponseEntity.ok(
                service.confirmSettlement(authentication.getName(), spaceId, settlementId)
        );
    }
}
