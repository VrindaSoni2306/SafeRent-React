
package com.saferent.dto.response;

public record UserResponseDTO(

    Long id,
    String name,
    String email,
    String phone,
    String role

) {}
