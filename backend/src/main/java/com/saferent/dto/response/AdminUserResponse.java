package com.saferent.dto.response;

public record AdminUserResponse(
        Long id,
        String name,
        String email,
        String role,
        String status
) {
}