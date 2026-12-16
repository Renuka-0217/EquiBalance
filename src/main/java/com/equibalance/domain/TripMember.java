package com.equibalance.domain;

public class TripMember {

    private final Long id;
    private final String name;
    private final String email;

    public TripMember(Long id, String name, String email) {
        if (id == null) {
            throw new IllegalArgumentException("Member ID cannot be null");
        }
        if (name == null || name.isBlank()) {
            throw new IllegalArgumentException("Member name cannot be empty");
        }
        this.id = id;
        this.name = name;
        this.email = email;
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getEmail() {
        return email;
    }
}
