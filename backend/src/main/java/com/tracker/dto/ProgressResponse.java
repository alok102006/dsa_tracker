package com.tracker.dto;

import java.time.LocalDateTime;
import java.util.Map;

public record ProgressResponse(Map<String, Object> progressJson, LocalDateTime updatedAt) {}
