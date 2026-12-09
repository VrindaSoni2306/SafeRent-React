package com.saferent.dto.response;

public class AuthResponseDTO {

    private String message;
    private String token;
    private String role;

    public AuthResponseDTO(String message, String token, String role) {
        this.message = message;
        this.token = token;
        this.role = role;
    }

    public String getMessage() {
        return message;
    }

    public String getToken() {
        return token;
    }

    public String getRole() {
        return role;
    }
}