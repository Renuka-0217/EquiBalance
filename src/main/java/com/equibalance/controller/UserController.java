package com.equibalance.controller;

import com.equibalance.model.entity.User;
import com.equibalance.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserRepository userRepository;

    public UserController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @GetMapping("/search")
    public ResponseEntity<List<UserSearchItem>> searchUsers(
            @RequestParam(name = "q", defaultValue = "") String query
    ) {
        String trimmed = query == null ? "" : query.trim();

        List<User> matches = trimmed.isEmpty()
                ? userRepository.findTop20ByOrderByFullNameAsc()
                : userRepository.findTop20ByFullNameContainingIgnoreCaseOrEmailContainingIgnoreCase(
                        trimmed,
                        trimmed
                );

        List<UserSearchItem> response = new ArrayList<>();
        for (User u : matches) {
            String fullName = u.getFullName() != null ? u.getFullName() : "";
            String email = u.getEmail() != null ? u.getEmail() : "";
            response.add(new UserSearchItem(u.getId(), u.getId(), fullName, fullName, email));
        }

        return ResponseEntity.ok(response);
    }

    public static class UserSearchItem {
        private final Long id;
        private final Long userId;
        private final String fullName;
        private final String name;
        private final String email;

        public UserSearchItem(Long id, Long userId, String fullName, String name, String email) {
            this.id = id;
            this.userId = userId;
            this.fullName = fullName;
            this.name = name;
            this.email = email;
        }

        public Long getId() { return id; }
        public Long getUserId() { return userId; }
        public String getFullName() { return fullName; }
        public String getName() { return name; }
        public String getEmail() { return email; }
    }
}
