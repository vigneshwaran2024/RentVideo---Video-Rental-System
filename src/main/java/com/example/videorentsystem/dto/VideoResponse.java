package com.example.videorentsystem.dto;

public record VideoResponse(Long id, String title, String director, String genre, boolean available) {
}
