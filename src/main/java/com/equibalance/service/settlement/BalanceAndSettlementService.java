package com.equibalance.service.settlement;

import com.equibalance.domain.MemberBalance;
import com.equibalance.domain.SplitShare;
import com.equibalance.domain.TripExpense;
import com.equibalance.domain.TripMember;
import com.equibalance.dto.settlement.CreateSettlementRequest;
import com.equibalance.dto.settlement.MemberBalanceResponse;
import com.equibalance.dto.settlement.SettlementRecordResponse;
import com.equibalance.dto.settlement.SpaceDashboardSummaryResponse;
import com.equibalance.model.entity.ActivityLog;
import com.equibalance.model.entity.Expense;
import com.equibalance.model.entity.ExpenseSpace;
import com.equibalance.model.entity.ExpenseSplit;
import com.equibalance.model.entity.Settlement;
import com.equibalance.model.entity.SpaceMember;
import com.equibalance.model.entity.User;
import com.equibalance.model.enums.SettlementStatus;
import com.equibalance.repository.ActivityLogRepository;
import com.equibalance.repository.ExpenseRepository;
import com.equibalance.repository.SettlementRepository;
import com.equibalance.repository.SpaceMemberRepository;
import com.equibalance.repository.UserRepository;
import com.equibalance.service.balance.BalanceCalculator;
import com.equibalance.service.space.ExpenseSpaceService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class BalanceAndSettlementService {

    private final ExpenseSpaceService spaceService;
    private final SpaceMemberRepository memberRepository;
    private final ExpenseRepository expenseRepository;
    private final SettlementRepository settlementRepository;
    private final UserRepository userRepository;
    private final ActivityLogRepository activityLogRepository;
    private final BalanceCalculator balanceCalculator = new BalanceCalculator();
    private final SmartSettlementEngine smartSettlementEngine = new SmartSettlementEngine();

    public BalanceAndSettlementService(
            ExpenseSpaceService spaceService,
            SpaceMemberRepository memberRepository,
            ExpenseRepository expenseRepository,
            SettlementRepository settlementRepository,
            UserRepository userRepository,
            ActivityLogRepository activityLogRepository
    ) {
        this.spaceService = spaceService;
        this.memberRepository = memberRepository;
        this.expenseRepository = expenseRepository;
        this.settlementRepository = settlementRepository;
        this.userRepository = userRepository;
        this.activityLogRepository = activityLogRepository;
    }

    public SpaceDashboardSummaryResponse getSpaceSummary(String requesterEmail, Long spaceId) {
        User requester = findUserByEmail(requesterEmail);
        ExpenseSpace space = spaceService.verifyMembership(spaceId, requester.getId());

        List<SpaceMember> spaceMembers = memberRepository.findBySpaceId(spaceId);
        List<TripMember> domainMembers = new ArrayList<>();
        Map<Long, String> memberNames = new HashMap<>();

        for (SpaceMember sm : spaceMembers) {
            User u = sm.getUser();
            domainMembers.add(new TripMember(u.getId(), u.getFullName(), u.getEmail()));
            memberNames.put(u.getId(), u.getFullName());
        }

        List<Expense> dbExpenses = expenseRepository.findBySpaceIdOrderByExpenseDateDescIdDesc(spaceId);
        BigDecimal totalExpensesAmount = BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        List<TripExpense> domainExpenses = new ArrayList<>();

        for (Expense exp : dbExpenses) {
            totalExpensesAmount = totalExpensesAmount.add(exp.getTotalAmount());
            List<SplitShare> shares = new ArrayList<>();
            for (ExpenseSplit sp : exp.getSplits()) {
                shares.add(new SplitShare(
                        sp.getUser().getId(),
                        sp.getUser().getFullName(),
                        sp.getShareAmount(),
                        sp.getPercentage()
                ));
            }
            domainExpenses.add(new TripExpense(
                    exp.getId(),
                    exp.getTitle(),
                    exp.getTotalAmount(),
                    exp.getPaidBy().getId(),
                    shares
            ));
        }

        List<MemberBalance> baseBalances = balanceCalculator.calculateBalances(domainMembers, domainExpenses);

        Map<Long, BigDecimal> sentMap = new HashMap<>();
        Map<Long, BigDecimal> receivedMap = new HashMap<>();
        for (TripMember m : domainMembers) {
            sentMap.put(m.getId(), BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP));
            receivedMap.put(m.getId(), BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP));
        }

        List<Settlement> settlements = settlementRepository.findBySpaceIdOrderByCreatedAtDesc(spaceId);
        List<SettlementRecordResponse> historyDtos = new ArrayList<>();

        for (Settlement s : settlements) {
            Long payerId = s.getPayer().getId();
            Long payeeId = s.getPayee().getId();
            BigDecimal amt = s.getAmount().setScale(2, RoundingMode.HALF_UP);

            if (s.getStatus() == SettlementStatus.CONFIRMED) {
                if (sentMap.containsKey(payerId)) {
                    sentMap.put(payerId, sentMap.get(payerId).add(amt));
                }
                if (receivedMap.containsKey(payeeId)) {
                    receivedMap.put(payeeId, receivedMap.get(payeeId).add(amt));
                }
            }

            historyDtos.add(new SettlementRecordResponse(
                    s.getId(),
                    spaceId,
                    payerId,
                    s.getPayer().getFullName(),
                    payeeId,
                    s.getPayee().getFullName(),
                    amt,
                    s.getStatus(),
                    s.getMarkedPaidAt(),
                    s.getConfirmedAt()
            ));
        }

        List<MemberBalanceResponse> balanceResponses = new ArrayList<>();
        List<MemberBalance> adjustedForSettlement = new ArrayList<>();

        for (MemberBalance mb : baseBalances) {
            BigDecimal sent = sentMap.getOrDefault(mb.getMemberId(), BigDecimal.ZERO);
            BigDecimal received = receivedMap.getOrDefault(mb.getMemberId(), BigDecimal.ZERO);

            BigDecimal adjustedNet = mb.getNetBalance()
                    .add(sent)
                    .subtract(received)
                    .setScale(2, RoundingMode.HALF_UP);

            balanceResponses.add(new MemberBalanceResponse(
                    mb.getMemberId(),
                    memberNames.get(mb.getMemberId()),
                    mb.getTotalPaid(),
                    mb.getTotalShare(),
                    sent,
                    received,
                    adjustedNet
            ));

            MemberBalance adjustedCopy = new MemberBalance(mb.getMemberId(), mb.getMemberName());
            if (adjustedNet.compareTo(BigDecimal.ZERO) > 0) {
                adjustedCopy.addPaid(adjustedNet);
            } else if (adjustedNet.compareTo(BigDecimal.ZERO) < 0) {
                adjustedCopy.addShare(adjustedNet.abs());
            }
            adjustedForSettlement.add(adjustedCopy);
        }

        List<SettlementSuggestion> suggestions = smartSettlementEngine.generateSuggestions(adjustedForSettlement);

        return new SpaceDashboardSummaryResponse(
                space.getId(),
                space.getName(),
                totalExpensesAmount,
                balanceResponses,
                suggestions,
                historyDtos
        );
    }

    @Transactional
    public SettlementRecordResponse markSettlementPaid(
            String requesterEmail,
            Long spaceId,
            CreateSettlementRequest request
    ) {
        User payer = findUserByEmail(requesterEmail);
        ExpenseSpace space = spaceService.verifyMembership(spaceId, payer.getId());

        if (request.getPayeeUserId() == null) {
            throw new IllegalArgumentException("Payee user ID is required");
        }
        if (payer.getId().equals(request.getPayeeUserId())) {
            throw new IllegalArgumentException("Payer and payee cannot be the same person");
        }
        if (request.getAmount() == null || request.getAmount().compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("Settlement amount must be greater than zero");
        }

        User payee = userRepository.findById(request.getPayeeUserId())
                .orElseThrow(() -> new IllegalArgumentException("Payee user not found"));
        spaceService.verifyMembership(spaceId, payee.getId());

        BigDecimal amt = request.getAmount().setScale(2, RoundingMode.HALF_UP);

        Settlement settlement = new Settlement();
        settlement.setSpace(space);
        settlement.setPayer(payer);
        settlement.setPayee(payee);
        settlement.setAmount(amt);
        settlement.setStatus(SettlementStatus.PENDING);
        settlement.setMarkedPaidAt(Instant.now());

        Settlement saved = settlementRepository.save(settlement);

        ActivityLog log = new ActivityLog();
        log.setSpace(space);
        log.setActor(payer);
        log.setActionType("SETTLEMENT_MARKED_PAID");
        log.setSummary(payer.getFullName() + " marked " + amt + " as paid to " + payee.getFullName());
        activityLogRepository.save(log);

        return toRecordResponse(saved);
    }

    @Transactional
    public SettlementRecordResponse confirmSettlement(
            String requesterEmail,
            Long spaceId,
            Long settlementId
    ) {
        User requester = findUserByEmail(requesterEmail);
        ExpenseSpace space = spaceService.verifyMembership(spaceId, requester.getId());

        Settlement settlement = settlementRepository.findById(settlementId)
                .orElseThrow(() -> new IllegalArgumentException("Settlement record not found"));

        if (!settlement.getSpace().getId().equals(spaceId)) {
            throw new IllegalArgumentException("Settlement does not belong to this space");
        }
        if (!settlement.getPayee().getId().equals(requester.getId())) {
            throw new IllegalArgumentException("Only the receiving member can confirm this settlement");
        }
        if (settlement.getStatus() != SettlementStatus.PENDING) {
            throw new IllegalArgumentException("Only pending settlements can be confirmed");
        }

        settlement.setStatus(SettlementStatus.CONFIRMED);
        settlement.setConfirmedAt(Instant.now());
        Settlement saved = settlementRepository.save(settlement);

        ActivityLog log = new ActivityLog();
        log.setSpace(space);
        log.setActor(requester);
        log.setActionType("SETTLEMENT_CONFIRMED");
        log.setSummary(requester.getFullName() + " confirmed receiving " + saved.getAmount() + " from " + saved.getPayer().getFullName());
        activityLogRepository.save(log);

        return toRecordResponse(saved);
    }

    private SettlementRecordResponse toRecordResponse(Settlement s) {
        return new SettlementRecordResponse(
                s.getId(),
                s.getSpace().getId(),
                s.getPayer().getId(),
                s.getPayer().getFullName(),
                s.getPayee().getId(),
                s.getPayee().getFullName(),
                s.getAmount(),
                s.getStatus(),
                s.getMarkedPaidAt(),
                s.getConfirmedAt()
        );
    }

    private User findUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("Authenticated user not found"));
    }
}
