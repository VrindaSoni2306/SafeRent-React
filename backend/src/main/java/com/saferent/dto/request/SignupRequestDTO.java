
package com.saferent.dto.request;

import com.saferent.entity.User.Role;
import jakarta.validation.constraints.*;

public record SignupRequestDTO(

    @NotBlank
    @Size(max = 100)
    String name,

    @NotBlank
    @Email
    @Size(max = 150)
    String email,

    @NotBlank
    @Pattern(regexp = "[0-9]{10}")
    String phone,

    @NotBlank
    @Size(min = 6)
    String password,

    @NotBlank
    String confirmPassword,

    @NotNull
    Role role

) {}
