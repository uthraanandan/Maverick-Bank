package com.hexaware.maverickbank.dto;

import com.hexaware.maverickbank.model.Role;
import jakarta.validation.constraints.*;
import lombok.Data;

import java.time.LocalDate;

@Data
public class UserRegistrationDTO {

    @NotBlank(message = "Username is required")
    @Size(min = 4, max = 20, message = "Username must be 4–20 characters long")
    @Pattern(
            regexp = "^[A-Za-z0-9_]{4,20}$",
            message = "Username can contain only letters, numbers, and underscores, and be 4–20 characters"
    )
    private String username;


    @NotBlank(message = "Password is required")
    @Size(min = 8, message = "Password must be at least 8 characters")
    private String password;

    @NotNull(message = "Role is required")
    private Role role;

    @NotBlank(message = "Name is required")
    private String name;
    @Pattern(
            regexp = "^[A-Za-z]+$",
            message = "Position must contain only letters"
    )
    private String position;
    @Pattern(
            regexp = "^[A-Za-z]+$",
            message = "Gender must contain only letters"
    )
    private String gender;

    @Pattern(regexp = "^[0-9]{10}$", message = "Contact number must be 10 digits")
    private String contactNumber;

    @Pattern(
            regexp = "^(?=.*[A-Za-z])(?=.*\\d)[A-Za-z\\d\\s,\\-./#]*$",
            message = "Address must contain both letters and numbers"
    )
    private String address;

    @Past(message = "Date of birth must be in the past")
    private LocalDate dateOfBirth;

    @Pattern(regexp = "^[0-9]{12}$", message = "Aadhar number must be 12 digits")
    private String aadharNumber;

    @Pattern(regexp = "^[A-Z]{5}[0-9]{4}[A-Z]{1}$", message = "Invalid PAN number format")
    private String panNumber;

    private Integer age;

    private Long branchId;
}
