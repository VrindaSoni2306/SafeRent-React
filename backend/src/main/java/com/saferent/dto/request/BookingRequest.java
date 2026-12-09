package com.saferent.dto.request;

import jakarta.validation.constraints.NotNull;

public record BookingRequest(@NotNull Long propertyId) {
}
