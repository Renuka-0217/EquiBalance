package com.equibalance.controller;

import com.equibalance.dto.space.AddMemberRequest;
import com.equibalance.dto.space.CreateSpaceRequest;
import com.equibalance.dto.space.ExpenseSpaceResponse;
import com.equibalance.service.space.ExpenseSpaceService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/spaces")
public class ExpenseSpaceController {

    private final ExpenseSpaceService spaceService;

    public ExpenseSpaceController(ExpenseSpaceService spaceService) {
        this.spaceService = spaceService;
    }

    @PostMapping
    public ResponseEntity<ExpenseSpaceResponse> createSpace(
            Authentication authentication,
            @RequestBody CreateSpaceRequest request
    ) {
        ExpenseSpaceResponse response = spaceService.createSpace(authentication.getName(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping
    public ResponseEntity<List<ExpenseSpaceResponse>> getMySpaces(Authentication authentication) {
        return ResponseEntity.ok(spaceService.getMySpaces(authentication.getName()));
    }

    @GetMapping("/{spaceId}")
    public ResponseEntity<ExpenseSpaceResponse> getSpaceDetails(
            Authentication authentication,
            @PathVariable Long spaceId
    ) {
        return ResponseEntity.ok(spaceService.getSpaceDetails(authentication.getName(), spaceId));
    }

    @DeleteMapping("/{spaceId}")
    public ResponseEntity<Void> deleteSpace(
            Authentication authentication,
            @PathVariable Long spaceId
    ) {
        spaceService.deleteSpaceAsAdmin(spaceId, authentication.getName());
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{spaceId}/members")
    public ResponseEntity<ExpenseSpaceResponse> addMember(
            Authentication authentication,
            @PathVariable Long spaceId,
            @RequestBody AddMemberRequest request
    ) {
        return ResponseEntity.ok(spaceService.addMember(authentication.getName(), spaceId, request));
    }

    @DeleteMapping("/{spaceId}/members/{memberIdOrEmail}")
    public ResponseEntity<ExpenseSpaceResponse> removeMember(
            Authentication authentication,
            @PathVariable Long spaceId,
            @PathVariable String memberIdOrEmail
    ) {
        return ResponseEntity.ok(
                spaceService.removeMemberAsAdmin(spaceId, memberIdOrEmail, authentication.getName())
        );
    }
}
