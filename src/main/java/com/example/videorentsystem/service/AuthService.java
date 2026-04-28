package com.example.videorentsystem.service;

import com.example.videorentsystem.domain.AppUser;
import com.example.videorentsystem.domain.Role;
import com.example.videorentsystem.dto.RegisterRequest;
import com.example.videorentsystem.dto.UserResponse;
import com.example.videorentsystem.exception.DuplicateResourceException;
import com.example.videorentsystem.exception.ResourceNotFoundException;
import com.example.videorentsystem.repository.AppUserRepository;
import java.util.Optional;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final AppUserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthService(AppUserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public UserResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.email())) {
            throw new DuplicateResourceException("User already exists with email: " + request.email());
        }

        Role role = Optional.ofNullable(request.role()).orElse(Role.CUSTOMER);
        AppUser user = new AppUser(
                request.email().trim().toLowerCase(),
                passwordEncoder.encode(request.password()),
                request.firstName().trim(),
                request.lastName().trim(),
                role);
        AppUser saved = userRepository.save(user);
        return new UserResponse(saved.getId(), saved.getEmail(), saved.getFirstName(), saved.getLastName(), saved.getRole());
    }

    public UserResponse findByEmail(String email) {
        AppUser user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));
        return new UserResponse(user.getId(), user.getEmail(), user.getFirstName(), user.getLastName(), user.getRole());
    }
}
