package com.community.community_chat.controller;

import com.community.community_chat.dto.*;
import com.community.community_chat.service.CommunityService;

import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/community")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class CommunityController {

    private final CommunityService communityService;

    @GetMapping("/posts")
    public List<PostResponse> getPosts() {
        return communityService.getPosts();
    }

    @PostMapping("/posts")
    public PostResponse createPost(@RequestBody PostRequest request) {
        return communityService.createPost(request);
    }

    @PostMapping("/comments")
    public CommentResponse createComment(@RequestBody CommentRequest request) {
        return communityService.createComment(request);
    }

    @PostMapping("/posts/{postId}/like")
    public PostResponse likePost(
            @PathVariable Long postId,
            @RequestParam Long userId) {
        return communityService.likePost(postId, userId);
    }

    @PostMapping("/posts/{postId}/report")
    public PostResponse reportPost(
            @PathVariable Long postId,
            @RequestParam Long userId,
            @RequestParam String reason) {
        return communityService.reportPost(postId, userId, reason);
    }

    @ExceptionHandler(RuntimeException.class)
    @ResponseStatus(org.springframework.http.HttpStatus.BAD_REQUEST)
    public String handleRuntimeException(RuntimeException e) {
        return e.getMessage();
    }
}