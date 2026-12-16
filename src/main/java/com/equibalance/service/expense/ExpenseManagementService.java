package com.equibalance.service.expense;

import com.equibalance.domain.SplitShare;
import com.equibalance.domain.TripMember;
import com.equibalance.dto.expense.CreateExpenseRequest;
import com.equibalance.dto.expense.ExpenseResponse;
import com.equibalance.dto.expense.ExpenseSplitResponse;
import com.equibalance.model.entity.ActivityLog;
import com.equibalance.model.entity.Expense;
import com.equibalance.model.entity.ExpenseSpace;
import com.equibalance.model.entity.ExpenseSplit;
import com.equibalance.model.entity.SpaceMember;
import com.equibalance.model.entity.User;
import com.equibalance.model.enums.SplitType;
import com.equibalance.repository.ActivityLogRepository;
import com.equibalance.repository.ExpenseRepository;
import com.equibalance.repository.SpaceMemberRepository;
import com.equibalance.repository.UserRepository;
import com.equibalance.service.space.ExpenseSpaceService;
import com.equibalance.service.split.SplitCalculator;
import com.equibalance.service.split.SplitCalculatorFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class ExpenseManagementService {

    private final ExpenseRepository expenseRepository;
    private final SpaceMemberRepository memberRepository;
    private final UserRepository userRepository;
    private final ActivityLogRepository activityLogRepository;
    private final ExpenseSpaceService spaceService;
    private final SplitCalculatorFactory splitCalculatorFactory = new SplitCalculatorFactory();

    public ExpenseManagementService(
            ExpenseRepository expenseRepository,
            SpaceMemberRepository memberRepository,
            UserRepository userRepository,
            ActivityLogRepository activityLogRepository,
            ExpenseSpaceService spaceService
    ) {
        this.expenseRepository = expenseRepository;
        this.memberRepository = memberRepository;
        this.userRepository = userRepository;
        this.activityLogRepository = activityLogRepository;
        this.spaceService = spaceService;
    }

    @Transactional
    public ExpenseResponse createExpense(String requesterEmail, Long spaceId, CreateExpenseRequest request) {
        User requester = findUserByEmail(requesterEmail);
        ExpenseSpace space = spaceService.verifyMembership(spaceId, requester.getId());

        Expense expense = new Expense();
        populateExpenseFromRequest(space, request, expense);

        Expense saved = expenseRepository.save(expense);
        recordActivity(
                space,
                requester,
                "EXPENSE_ADDED",
                "Added expense '" + saved.getTitle() + "' (" + saved.getTotalAmount() + ")"
        );

        return toResponse(saved);
    }

    public List<ExpenseResponse> getSpaceExpenses(String requesterEmail, Long spaceId) {
        User requester = findUserByEmail(requesterEmail);
        spaceService.verifyMembership(spaceId, requester.getId());

        List<Expense> expenses = expenseRepository.findBySpaceIdOrderByExpenseDateDescIdDesc(spaceId);
        List<ExpenseResponse> responses = new ArrayList<>();
        for (Expense expense : expenses) {
            responses.add(toResponse(expense));
        }
        return responses;
    }

    @Transactional
    public ExpenseResponse updateExpense(
            String requesterEmail,
            Long spaceId,
            Long expenseId,
            CreateExpenseRequest request
    ) {
        User requester = findUserByEmail(requesterEmail);
        ExpenseSpace space = spaceService.verifyMembership(spaceId, requester.getId());

        Expense expense = expenseRepository.findById(expenseId)
                .orElseThrow(() -> new IllegalArgumentException("Expense not found"));

        if (!expense.getSpace().getId().equals(spaceId)) {
            throw new IllegalArgumentException("Expense does not belong to this space");
        }

        expense.getSplits().clear();
        populateExpenseFromRequest(space, request, expense);

        Expense saved = expenseRepository.save(expense);
        recordActivity(
                space,
                requester,
                "EXPENSE_UPDATED",
                "Updated expense '" + saved.getTitle() + "' (" + saved.getTotalAmount() + ")"
        );

        return toResponse(saved);
    }

    @Transactional
    public void deleteExpense(String requesterEmail, Long spaceId, Long expenseId) {
        User requester = findUserByEmail(requesterEmail);
        ExpenseSpace space = spaceService.verifyMembership(spaceId, requester.getId());

        Expense expense = expenseRepository.findById(expenseId)
                .orElseThrow(() -> new IllegalArgumentException("Expense not found"));

        if (!expense.getSpace().getId().equals(spaceId)) {
            throw new IllegalArgumentException("Expense does not belong to this space");
        }

        String title = expense.getTitle();
        expenseRepository.delete(expense);
        recordActivity(space, requester, "EXPENSE_DELETED", "Deleted expense '" + title + "'");
    }

    private void populateExpenseFromRequest(ExpenseSpace space, CreateExpenseRequest request, Expense expense) {
        if (request.getTitle() == null || request.getTitle().isBlank()) {
            throw new IllegalArgumentException("Expense title is required");
        }
        if (request.getTotalAmount() == null || request.getTotalAmount().compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("Expense total amount must be greater than zero");
        }
        if (request.getPaidByUserId() == null) {
            throw new IllegalArgumentException("Payer user ID is required");
        }
        if (request.getSplitType() == null) {
            throw new IllegalArgumentException("Split type is required");
        }
        if (request.getParticipantUserIds() == null || request.getParticipantUserIds().isEmpty()) {
            throw new IllegalArgumentException("At least one participant is required");
        }

        List<SpaceMember> spaceMembers = memberRepository.findBySpaceId(space.getId());
        Map<Long, User> memberUserMap = new HashMap<>();
        for (SpaceMember sm : spaceMembers) {
            memberUserMap.put(sm.getUser().getId(), sm.getUser());
        }

        User payer = memberUserMap.get(request.getPaidByUserId());
        if (payer == null) {
            throw new IllegalArgumentException("Payer must be a member of this space");
        }

        List<TripMember> domainParticipants = new ArrayList<>();
        for (Long participantId : request.getParticipantUserIds()) {
            User participantUser = memberUserMap.get(participantId);
            if (participantUser == null) {
                throw new IllegalArgumentException("Participant ID " + participantId + " is not in this space");
            }
            domainParticipants.add(new TripMember(
                    participantUser.getId(),
                    participantUser.getFullName(),
                    participantUser.getEmail()
            ));
        }

        BigDecimal scaledTotal = request.getTotalAmount().setScale(2, RoundingMode.HALF_UP);
        SplitType splitType = request.getSplitType();
        SplitCalculator calculator = splitCalculatorFactory.getCalculator(splitType);
        List<SplitShare> calculatedShares = calculator.calculate(
                scaledTotal,
                domainParticipants,
                request.getMemberValues()
        );

        expense.setSpace(space);
        expense.setPaidBy(payer);
        expense.setTitle(request.getTitle().trim());
        expense.setDescription(request.getDescription() != null ? request.getDescription().trim() : "");
        expense.setTotalAmount(scaledTotal);
        expense.setSplitType(splitType);
        expense.setCategory(
                (request.getCategory() == null || request.getCategory().isBlank())
                        ? "GENERAL"
                        : request.getCategory().trim().toUpperCase()
        );
        expense.setExpenseDate(request.getExpenseDate() != null ? request.getExpenseDate() : LocalDate.now());

        for (SplitShare share : calculatedShares) {
            User splitUser = memberUserMap.get(share.getMemberId());
            ExpenseSplit splitEntity = new ExpenseSplit();
            splitEntity.setExpense(expense);
            splitEntity.setUser(splitUser);
            splitEntity.setShareAmount(share.getAmount());
            splitEntity.setPercentage(share.getPercentage());
            expense.getSplits().add(splitEntity);
        }
    }

    private ExpenseResponse toResponse(Expense expense) {
        List<ExpenseSplitResponse> splitDtos = new ArrayList<>();
        for (ExpenseSplit split : expense.getSplits()) {
            splitDtos.add(new ExpenseSplitResponse(
                    split.getUser().getId(),
                    split.getUser().getFullName(),
                    split.getShareAmount(),
                    split.getPercentage()
            ));
        }

        return new ExpenseResponse(
                expense.getId(),
                expense.getSpace().getId(),
                expense.getTitle(),
                expense.getDescription(),
                expense.getTotalAmount(),
                expense.getPaidBy().getId(),
                expense.getPaidBy().getFullName(),
                expense.getSplitType(),
                expense.getCategory(),
                expense.getExpenseDate(),
                splitDtos
        );
    }

    private User findUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("Authenticated user not found"));
    }

    private void recordActivity(ExpenseSpace space, User actor, String actionType, String summary) {
        ActivityLog log = new ActivityLog();
        log.setSpace(space);
        log.setActor(actor);
        log.setActionType(actionType);
        log.setSummary(summary);
        activityLogRepository.save(log);
    }
}
