
package com.saferent.dto.request;

import jakarta.validation.constraints.NotBlank;

public record GoogleAuthRequestDTO(

    @NotBlank
    String credential

) {}
