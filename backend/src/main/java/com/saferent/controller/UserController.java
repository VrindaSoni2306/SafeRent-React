
package com.saferent.controller;

import com.saferent.service.UserService;
import com.saferent.dto.request.ProfileUpdateRequest;
import com.saferent.dto.response.DashboardResponse;
import com.saferent.dto.response.ProfileResponse;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/me")
    public ProfileResponse getProfile(Authentication authentication) {
        return userService.getProfile(authentication.getName());
    }

    @GetMapping("/me/dashboard")
    public DashboardResponse getDashboard(Authentication authentication) {
        return userService.getDashboard(authentication.getName());
    }

    @PutMapping("/me")
    public ProfileResponse updateProfile(
            Authentication authentication,
            @RequestBody ProfileUpdateRequest request) {
        return userService.updateProfile(authentication.getName(), request);
    }
}
