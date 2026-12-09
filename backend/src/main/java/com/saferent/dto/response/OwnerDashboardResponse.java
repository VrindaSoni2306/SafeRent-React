package com.saferent.dto.response;

public record OwnerDashboardResponse(
        long totalProperties,
        long approvedProperties,
        long pendingProperties
) {
}
