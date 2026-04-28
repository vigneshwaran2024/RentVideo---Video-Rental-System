package com.example.videorentsystem.controller;

import com.example.videorentsystem.dto.LoginResponse;
import com.example.videorentsystem.dto.RegisterRequest;
import com.example.videorentsystem.dto.UserResponse;
import com.example.videorentsystem.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/public")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    public UserResponse register(@Valid @RequestBody RegisterRequest request) {
        return authService.register(request);
    }

    @GetMapping("/login")
    public LoginResponse login(Authentication authentication) {
        UserResponse user = authService.findByEmail(authentication.getName());
        return new LoginResponse("Login successful", user.email(), user.role());
    }
}
