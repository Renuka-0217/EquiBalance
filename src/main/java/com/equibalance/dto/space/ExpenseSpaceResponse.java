package com.equibalance.dto.space;

import java.time.Instant;
import java.util.List;

public class ExpenseSpaceResponse {

    private final Long id;
    private final String name;
    private final String description;
    private final String category;
    private final Long createdByUserId;
    private final Instant createdAt;
    private final List<SpaceMemberResponse> members;

    public ExpenseSpaceResponse(
            Long id,
            String name,
            String description,
            String category,
            Long createdByUserId,
            Instant createdAt,
            List<SpaceMemberResponse> members
    ) {
        this.id = id;
        this.name = name;
        this.description = description;
        this.category = category;
        this.createdByUserId = createdByUserId;
        this.createdAt = createdAt;
        this.members = members;
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getDescription() {
        return description;
    }

    public String getCategory() {
        return category;
    }

    public Long getCreatedByUserId() {
        return createdByUserId;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public List<SpaceMemberResponse> getMembers() {
        return members;
    }
}
