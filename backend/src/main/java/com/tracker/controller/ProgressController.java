package com.tracker.controller;

import com.tracker.dto.ProgressRequest;
import com.tracker.dto.ProgressResponse;
import com.tracker.model.Progress;
import com.tracker.repository.ProgressRepository;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

@RestController
@RequestMapping("/api/progress")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class ProgressController {

    @Autowired
    private ProgressRepository progressRepository;

    @GetMapping
    public ResponseEntity<?> getProgress(HttpServletRequest request) {
        String userId = (String) request.getAttribute("userId");
        if (userId == null) {
            return ResponseEntity.status(401).body("Unauthorized");
        }

        Optional<Progress> progressOpt = progressRepository.findByUserId(userId);
        if (progressOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Progress progress = progressOpt.get();
        return ResponseEntity.ok(new ProgressResponse(progress.getProgressJson(), progress.getUpdatedAt()));
    }

    @PutMapping
    public ResponseEntity<?> saveProgress(@RequestBody ProgressRequest progressRequest, HttpServletRequest request) {
        String userId = (String) request.getAttribute("userId");
        if (userId == null) {
            return ResponseEntity.status(401).body("Unauthorized");
        }

        Optional<Progress> progressOpt = progressRepository.findByUserId(userId);
        Progress progress;
        if (progressOpt.isPresent()) {
            progress = progressOpt.get();
            progress.setProgressJson(progressRequest.progressJson());
        } else {
            progress = new Progress();
            progress.setUserId(userId);
            progress.setProgressJson(progressRequest.progressJson());
        }

        progressRepository.save(progress);
        return ResponseEntity.ok().build();
    }
}
