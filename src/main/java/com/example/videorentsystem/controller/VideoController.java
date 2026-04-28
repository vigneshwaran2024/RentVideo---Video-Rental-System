package com.example.videorentsystem.controller;

import com.example.videorentsystem.dto.VideoRequest;
import com.example.videorentsystem.dto.VideoResponse;
import com.example.videorentsystem.service.VideoService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class VideoController {

    private final VideoService videoService;

    public VideoController(VideoService videoService) {
        this.videoService = videoService;
    }

    @GetMapping("/videos")
    public List<VideoResponse> listAvailableVideos() {
        return videoService.listAvailableVideos();
    }

    @GetMapping("/videos/{id}")
    public VideoResponse getVideo(@PathVariable Long id) {
        return videoService.getById(id);
    }

    @PostMapping("/admin/videos")
    @ResponseStatus(HttpStatus.CREATED)
    public VideoResponse createVideo(@Valid @RequestBody VideoRequest request) {
        return videoService.create(request);
    }

    @PutMapping("/admin/videos/{id}")
    public VideoResponse updateVideo(@PathVariable Long id, @Valid @RequestBody VideoRequest request) {
        return videoService.update(id, request);
    }

    @DeleteMapping("/admin/videos/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteVideo(@PathVariable Long id) {
        videoService.delete(id);
    }
}
