package com.example.videorentsystem.dto;

import com.example.videorentsystem.domain.Role;

public record LoginResponse(String message, String email, Role role) {
}
