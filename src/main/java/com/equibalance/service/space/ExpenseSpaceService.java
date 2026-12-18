package com.equibalance.service.space;

import com.equibalance.dto.space.AddMemberRequest;
import com.equibalance.dto.space.CreateSpaceRequest;
import com.equibalance.dto.space.ExpenseSpaceResponse;
import com.equibalance.dto.space.SpaceMemberResponse;
import com.equibalance.model.entity.ActivityLog;
import com.equibalance.model.entity.ExpenseSpace;
import com.equibalance.model.entity.SpaceMember;
import com.equibalance.model.entity.User;
import com.equibalance.model.enums.MemberRole;
import com.equibalance.repository.ActivityLogRepository;
import com.equibalance.repository.ExpenseSpaceRepository;
import com.equibalance.repository.SpaceMemberRepository;
import com.equibalance.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.List;

@Service
public class ExpenseSpaceService {

    private final ExpenseSpaceRepository spaceRepository;
    private final SpaceMemberRepository memberRepository;
    private final UserRepository userRepository;
    private final ActivityLogRepository activityLogRepository;

    public ExpenseSpaceService(
            ExpenseSpaceRepository spaceRepository,
            SpaceMemberRepository memberRepository,
            UserRepository userRepository,
            ActivityLogRepository activityLogRepository
    ) {
        this.spaceRepository = spaceRepository;
        this.memberRepository = memberRepository;
        this.userRepository = userRepository;
        this.activityLogRepository = activityLogRepository;
    }

    @Transactional
    public ExpenseSpaceResponse createSpace(String requesterEmail, CreateSpaceRequest request) {
        User creator = findUserByEmail(requesterEmail);

        if (request.getName() == null || request.getName().isBlank()) {
            throw new IllegalArgumentException("Space name is required");
        }
        if (request.getCategory() == null || request.getCategory().isBlank()) {
            throw new IllegalArgumentException("Space category is required");
        }

        ExpenseSpace space = new ExpenseSpace();
        space.setName(request.getName().trim());
        space.setDescription(request.getDescription() != null ? request.getDescription().trim() : "");
        space.setCategory(request.getCategory().trim().toUpperCase());
        space.setCreatedBy(creator);

        ExpenseSpace savedSpace = spaceRepository.save(space);

        SpaceMember adminMember = new SpaceMember();
        adminMember.setSpace(savedSpace);
        adminMember.setUser(creator);
        adminMember.setRole(MemberRole.ADMIN);
        memberRepository.save(adminMember);

        recordActivity(savedSpace, creator, "SPACE_CREATED", "Created space '" + savedSpace.getName() + "'");

        return buildSpaceResponse(savedSpace);
    }

    public List<ExpenseSpaceResponse> getMySpaces(String requesterEmail) {
        User currentUser = findUserByEmail(requesterEmail);
        List<SpaceMember> memberships = memberRepository.findByUserId(currentUser.getId());

        List<ExpenseSpaceResponse> responses = new ArrayList<>();
        for (SpaceMember membership : memberships) {
            responses.add(buildSpaceResponse(membership.getSpace()));
        }
        return responses;
    }

    public ExpenseSpaceResponse getSpaceDetails(String requesterEmail, Long spaceId) {
        User currentUser = findUserByEmail(requesterEmail);
        ExpenseSpace space = verifyMembership(spaceId, currentUser.getId());
        return buildSpaceResponse(space);
    }

    @Transactional
    public ExpenseSpaceResponse addMember(String requesterEmail, Long spaceId, AddMemberRequest request) {
        User requester = findUserByEmail(requesterEmail);
        ExpenseSpace space = verifyAdmin(spaceId, requester.getId());

        if (request.getEmail() == null || request.getEmail().isBlank()) {
            throw new IllegalArgumentException("Member email is required");
        }

        User newMemberUser = userRepository.findByEmail(request.getEmail().trim().toLowerCase())
                .orElseThrow(() -> new IllegalArgumentException("No registered user found with this email"));

        if (memberRepository.existsBySpaceIdAndUserId(spaceId, newMemberUser.getId())) {
            throw new IllegalArgumentException("User is already a member of this space");
        }

        SpaceMember member = new SpaceMember();
        member.setSpace(space);
        member.setUser(newMemberUser);
        member.setRole(MemberRole.MEMBER);
        memberRepository.save(member);

        recordActivity(space, requester, "MEMBER_ADDED", "Added " + newMemberUser.getFullName() + " to the space");

        return buildSpaceResponse(space);
    }

    @Transactional
    public ExpenseSpaceResponse removeMemberAsAdmin(Long spaceId, String memberIdOrEmail, String requesterEmail) {
        User requester = findUserByEmail(requesterEmail);
        ExpenseSpace space = verifyAdmin(spaceId, requester.getId());

        List<SpaceMember> members = memberRepository.findBySpaceId(spaceId);
        String targetKey = memberIdOrEmail == null ? "" : memberIdOrEmail.trim().toLowerCase();

        SpaceMember target = members.stream()
                .filter(m ->
                        String.valueOf(m.getUser().getId()).equals(targetKey)
                                || (m.getUser().getEmail() != null
                                && m.getUser().getEmail().trim().toLowerCase().equals(targetKey))
                )
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("Member not found in this space"));

        if (target.getRole() == MemberRole.ADMIN || target.getUser().getId().equals(requester.getId())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Group admin cannot be removed");
        }

        memberRepository.delete(target);
        recordActivity(space, requester, "MEMBER_REMOVED", "Removed " + target.getUser().getFullName() + " from the space");

        return buildSpaceResponse(space);
    }

    @Transactional
    public void deleteSpaceAsAdmin(Long spaceId, String requesterEmail) {
        User requester = findUserByEmail(requesterEmail);
        ExpenseSpace space = verifyAdmin(spaceId, requester.getId());

        activityLogRepository.deleteAll(activityLogRepository.findBySpaceIdOrderByCreatedAtDesc(spaceId));
        memberRepository.deleteAll(memberRepository.findBySpaceId(spaceId));
        spaceRepository.delete(space);
    }

    public ExpenseSpace verifyMembership(Long spaceId, Long userId) {
        ExpenseSpace space = spaceRepository.findById(spaceId)
                .orElseThrow(() -> new IllegalArgumentException("Expense space not found"));

        if (!memberRepository.existsBySpaceIdAndUserId(spaceId, userId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You do not have access to this expense space");
        }
        return space;
    }

    private ExpenseSpace verifyAdmin(Long spaceId, Long userId) {
        ExpenseSpace space = verifyMembership(spaceId, userId);

        SpaceMember membership = memberRepository.findBySpaceId(spaceId).stream()
                .filter(m -> m.getUser().getId().equals(userId))
                .findFirst()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.FORBIDDEN, "Membership not found"));

        if (membership.getRole() != MemberRole.ADMIN) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only the group admin can perform this action");
        }
        return space;
    }

    private User findUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("Authenticated user not found"));
    }

    private ExpenseSpaceResponse buildSpaceResponse(ExpenseSpace space) {
        List<SpaceMember> members = memberRepository.findBySpaceId(space.getId());
        List<SpaceMemberResponse> memberDtos = new ArrayList<>();

        for (SpaceMember m : members) {
            memberDtos.add(new SpaceMemberResponse(
                    m.getUser().getId(),
                    m.getUser().getFullName(),
                    m.getUser().getEmail(),
                    m.getRole()
            ));
        }

        return new ExpenseSpaceResponse(
                space.getId(),
                space.getName(),
                space.getDescription(),
                space.getCategory(),
                space.getCreatedBy().getId(),
                space.getCreatedAt(),
                memberDtos
        );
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
