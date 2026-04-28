package com.example.videorentsystem.dto;

import com.example.videorentsystem.domain.Role;

public record UserResponse(Long id, String email, String firstName, String lastName, Role role) {
}
