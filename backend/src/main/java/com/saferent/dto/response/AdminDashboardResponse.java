package com.saferent.dto.response;

public record AdminDashboardResponse(
        long totalUsers,
        long totalOwners,
        long totalProperties,
        long pendingApprovals
) {
}