
package com.saferent.dto.response;

public record PropertyResponseDTO(
        Long id,
        String title,
        String description,
        String location,
        String address,
        Double rent,
        String propertyType,
        Integer rooms,
        Integer availableRooms,
        String amenities,
        String imageUrl,
        String status,
        String ownerName,
        String ownerEmail
) {
}
