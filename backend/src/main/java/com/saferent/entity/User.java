package com.saferent.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "users")
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String name;

    @Column(nullable = false, unique = true, length = 150)
    private String email;

    @Column(length = 10)
    private String phone;

    @Column
    private String password;

    @Column(unique = true)
    private String googleId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Role role;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private AccountStatus accountStatus = AccountStatus.ACTIVE;

    private LocalDateTime createdAt = LocalDateTime.now();

    public enum Role {
        USER, OWNER, ADMIN
    }

    public enum AccountStatus {
        ACTIVE, BLOCKED
    }

    // Generate getters and setters
    
}