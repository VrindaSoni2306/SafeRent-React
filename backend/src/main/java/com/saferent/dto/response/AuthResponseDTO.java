
package com.saferent.dto.response;

public record AuthResponseDTO(

    boolean success,
    String message,
    UserResponseDTO user

) {}
