package com.saferent.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public record PropertyRequestDTO(
        @NotBlank
        String title,
        @NotBlank
        String description,
        @NotBlank
        String location,
        @NotBlank
        String address,
        @NotNull
        @Positive
        Double rent,
        @NotBlank
        String propertyType,
        @NotNull
        @Positive
        Integer rooms,
        @NotNull
        @Min(0)
        Integer availableRooms,
        @NotBlank
        String amenities,
        @NotBlank
        @Size(max = 2048)
        String imageUrl
) {
}
