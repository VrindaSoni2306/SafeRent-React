
package com.saferent.dto.request;

public record PropertyRequestDTO(
        String title,
        String description,
        String location,
        String address,
        Double rent,
        String propertyType,
        Integer rooms,
        Integer availableRooms,
        String amenities,
        String imageUrl
) {
}
