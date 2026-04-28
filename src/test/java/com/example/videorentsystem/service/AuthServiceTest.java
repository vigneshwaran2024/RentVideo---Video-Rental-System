package com.example.videorentsystem.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.when;

import com.example.videorentsystem.domain.Role;
import com.example.videorentsystem.dto.RegisterRequest;
import com.example.videorentsystem.exception.DuplicateResourceException;
import com.example.videorentsystem.repository.AppUserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Captor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private AppUserRepository userRepository;

    private final PasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    @InjectMocks
    private AuthService authService;

    @Captor
    private ArgumentCaptor<com.example.videorentsystem.domain.AppUser> userCaptor;

    @Test
    void registerHashesPasswordAndDefaultsRole() {
        authService = new AuthService(userRepository, passwordEncoder);
        when(userRepository.existsByEmail("user@example.com")).thenReturn(false);
        when(userRepository.save(userCaptor.capture())).thenAnswer(invocation -> invocation.getArgument(0));

        var response = authService.register(new RegisterRequest(
                "user@example.com",
                "secret",
                "Jane",
                "Doe",
                null));

        assertThat(response.email()).isEqualTo("user@example.com");
        assertThat(response.role()).isEqualTo(Role.CUSTOMER);
        assertThat(passwordEncoder.matches("secret", userCaptor.getValue().getPassword())).isTrue();
    }

    @Test
    void registerRejectsDuplicateEmail() {
        authService = new AuthService(userRepository, passwordEncoder);
        when(userRepository.existsByEmail("user@example.com")).thenReturn(true);

        assertThrows(DuplicateResourceException.class, () -> authService.register(new RegisterRequest(
                "user@example.com",
                "secret",
                "Jane",
                "Doe",
                Role.ADMIN)));
    }
}
