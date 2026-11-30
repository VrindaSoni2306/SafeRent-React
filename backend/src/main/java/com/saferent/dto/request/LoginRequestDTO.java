
package com.saferent.dto.request;

import com.saferent.entity.User.Role;
import jakarta.validation.constraints.*;

public record LoginRequestDTO(

    @NotBlank
    @Email
    String email,

    @NotBlank
    String password,

    @NotNull
    Role role

) {}
