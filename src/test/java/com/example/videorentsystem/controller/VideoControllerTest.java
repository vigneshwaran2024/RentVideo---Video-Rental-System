package com.example.videorentsystem.controller;

import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.httpBasic;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.example.videorentsystem.domain.AppUser;
import com.example.videorentsystem.domain.Role;
import com.example.videorentsystem.dto.VideoResponse;
import com.example.videorentsystem.repository.AppUserRepository;
import com.example.videorentsystem.service.VideoService;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
class VideoControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private AppUserRepository appUserRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @MockitoBean
    private VideoService videoService;

    @BeforeEach
    void setUp() {
        appUserRepository.deleteAll();
        appUserRepository.save(new AppUser(
                "customer@example.com",
                passwordEncoder.encode("password"),
                "Jane",
                "Doe",
                Role.CUSTOMER));
    }

    @Test
    void listVideosRequiresAuthentication() throws Exception {
        when(videoService.listAvailableVideos()).thenReturn(List.of(new VideoResponse(1L, "Movie", "Director", "Drama", true)));

        mockMvc.perform(get("/api/videos").with(httpBasic("customer@example.com", "password")))
                .andExpect(status().isOk());
    }

    @Test
    void adminOnlyCreateIsForbiddenForCustomer() throws Exception {
        mockMvc.perform(post("/api/admin/videos").with(httpBasic("customer@example.com", "password"))
                        .contentType("application/json")
                        .content("{\"title\":\"Movie\",\"director\":\"Director\",\"genre\":\"Drama\"}"))
                .andExpect(status().isForbidden());
    }
}
