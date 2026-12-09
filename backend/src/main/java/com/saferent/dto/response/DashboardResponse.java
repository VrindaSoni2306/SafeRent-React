package com.saferent.dto.response;

public class DashboardResponse {
    private long totalBookings;
    private long pendingBookings;
    private long approvedBookings;

    public DashboardResponse(long totalBookings, long pendingBookings,
                             long approvedBookings) {
        this.totalBookings = totalBookings;
        this.pendingBookings = pendingBookings;
        this.approvedBookings = approvedBookings;
    }

    public long getTotalBookings() {
        return totalBookings;
    }

    public long getPendingBookings() {
        return pendingBookings;
    }

    public long getApprovedBookings() {
        return approvedBookings;
    }
}