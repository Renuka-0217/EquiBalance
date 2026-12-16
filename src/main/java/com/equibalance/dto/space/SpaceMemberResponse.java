package com.equibalance.dto.space;

import com.equibalance.model.enums.MemberRole;

public class SpaceMemberResponse {

    private final Long userId;
    private final String fullName;
    private final String email;
    private final MemberRole role;

    public SpaceMemberResponse(Long userId, String fullName, String email, MemberRole role) {
        this.userId = userId;
        this.fullName = fullName;
        this.email = email;
        this.role = role;
    }

    public Long getUserId() {
        return userId;
    }

    public String getFullName() {
        return fullName;
    }

    public String getEmail() {
        return email;
    }

    public MemberRole getRole() {
        return role;
    }
}
