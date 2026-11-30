
package com.saferent.controller;

import com.saferent.service.UserService;
import com.saferent.dto.request.ProfileUpdateRequest;
import com.saferent.dto.response.DashboardResponse;
import com.saferent.dto.response.ProfileResponse;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/profile/{userId}")
    public ProfileResponse getProfile(@PathVariable Long userId) {
        return userService.getProfile(userId);
    }

    @GetMapping("/dashboard/{userId}")
public DashboardResponse getDashboard(
        @PathVariable Long userId) {
    return userService.getDashboard(userId);
}

    @PutMapping("/profile/{userId}")
    public ProfileResponse updateProfile(
            @PathVariable Long userId,
            @RequestBody ProfileUpdateRequest request) {

        return userService.updateProfile(userId, request);
    }
}
