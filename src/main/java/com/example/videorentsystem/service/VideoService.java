package com.example.videorentsystem.service;

import com.example.videorentsystem.domain.Video;
import com.example.videorentsystem.dto.VideoRequest;
import com.example.videorentsystem.dto.VideoResponse;
import com.example.videorentsystem.exception.ResourceNotFoundException;
import com.example.videorentsystem.repository.VideoRepository;
import java.util.List;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class VideoService {

    private final VideoRepository videoRepository;

    public VideoService(VideoRepository videoRepository) {
        this.videoRepository = videoRepository;
    }

    @Transactional(readOnly = true)
    public List<VideoResponse> listAvailableVideos() {
        return videoRepository.findByAvailableTrue().stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public VideoResponse getById(Long id) {
        return toResponse(findVideo(id));
    }

    public VideoResponse create(VideoRequest request) {
        Video video = new Video(request.title().trim(), request.director().trim(), request.genre().trim(), defaultAvailability(request.available()));
        return toResponse(videoRepository.save(video));
    }

    public VideoResponse update(Long id, VideoRequest request) {
        Video video = findVideo(id);
        video.setTitle(request.title().trim());
        video.setDirector(request.director().trim());
        video.setGenre(request.genre().trim());
        video.setAvailable(defaultAvailability(request.available()));
        return toResponse(videoRepository.save(video));
    }

    public void delete(Long id) {
        Video video = findVideo(id);
        videoRepository.delete(video);
    }

    private Video findVideo(Long id) {
        return videoRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Video not found with id: " + id));
    }

    private VideoResponse toResponse(Video video) {
        return new VideoResponse(video.getId(), video.getTitle(), video.getDirector(), video.getGenre(), video.isAvailable());
    }

    private boolean defaultAvailability(Boolean available) {
        return available == null || available;
    }
}
