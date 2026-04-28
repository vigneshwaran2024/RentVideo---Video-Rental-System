package com.example.videorentsystem.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.when;

import com.example.videorentsystem.domain.Video;
import com.example.videorentsystem.dto.VideoRequest;
import com.example.videorentsystem.exception.ResourceNotFoundException;
import com.example.videorentsystem.repository.VideoRepository;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class VideoServiceTest {

    @Mock
    private VideoRepository videoRepository;

    @InjectMocks
    private VideoService videoService;

    @Test
    void createReturnsSavedVideo() {
        when(videoRepository.save(org.mockito.ArgumentMatchers.any(Video.class))).thenAnswer(invocation -> invocation.getArgument(0, Video.class));

        var response = videoService.create(new VideoRequest("Movie", "Director", "Drama", null));

        assertThat(response.title()).isEqualTo("Movie");
        assertThat(response.available()).isTrue();
    }

    @Test
    void listAvailableVideosFiltersUnavailableEntries() {
        Video available = new Video("A", "D", "G", true);
        when(videoRepository.findByAvailableTrue()).thenReturn(List.of(available));

        var responses = videoService.listAvailableVideos();

        assertThat(responses).hasSize(1);
        assertThat(responses.getFirst().title()).isEqualTo("A");
    }

    @Test
    void getByIdThrowsWhenMissing() {
        when(videoRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> videoService.getById(99L));
    }
}
