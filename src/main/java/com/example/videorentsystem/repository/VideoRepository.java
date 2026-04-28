package com.example.videorentsystem.repository;

import com.example.videorentsystem.domain.Video;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface VideoRepository extends JpaRepository<Video, Long> {

    List<Video> findByAvailableTrue();
}
