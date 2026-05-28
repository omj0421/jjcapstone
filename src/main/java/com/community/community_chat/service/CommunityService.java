package com.community.community_chat.service;

import com.community.community_chat.dto.*;
import com.community.community_chat.entity.*;
import com.community.community_chat.repository.*;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
@RequiredArgsConstructor
public class CommunityService {

    private final PostRepository postRepository;
    private final CommentRepository commentRepository;
    private final UserRepository userRepository;
    private final PostLikeRepository postLikeRepository;
    private final PostReportRepository postReportRepository;

    public List<PostResponse> getPosts() {
        return postRepository.findByDeletedFalseOrderByCreatedAtDesc()
                .stream()
                .map(this::toPostResponse)
                .toList();
    }

    public PostResponse createPost(PostRequest request) {
        User user = userRepository.findById(request.getAuthorId())
                .orElseThrow(() -> new RuntimeException("사용자를 찾을 수 없습니다."));

        Post post = new Post();
        post.setUser(user);
        post.setTitle(request.getTitle());
        post.setContent(request.getContent());
        post.setCategory(request.getCategory());
        post.setCreatedAt(LocalDateTime.now());

        Post saved = postRepository.save(post);

        return toPostResponse(saved);
    }

    public CommentResponse createComment(CommentRequest request) {
        Post post = postRepository.findById(request.getPostId())
                .orElseThrow(() -> new RuntimeException("게시글을 찾을 수 없습니다."));

        User user = userRepository.findById(request.getAuthorId())
                .orElseThrow(() -> new RuntimeException("사용자를 찾을 수 없습니다."));

        Comment comment = new Comment();
        comment.setPost(post);
        comment.setUser(user);
        comment.setContent(request.getContent());
        comment.setCreatedAt(LocalDateTime.now());

        Comment saved = commentRepository.save(comment);

        return toCommentResponse(saved);
    }

    public PostResponse likePost(Long postId, Long userId) {
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new RuntimeException("게시글을 찾을 수 없습니다."));

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("사용자를 찾을 수 없습니다."));

        if (postLikeRepository.existsByPostPostIdAndUserUserId(postId, userId)) {
            throw new RuntimeException("이미 추천한 게시글입니다.");
        }

        PostLike like = new PostLike();
        like.setPost(post);
        like.setUser(user);
        postLikeRepository.save(like);

        post.setLikeCount(post.getLikeCount() + 1);
        postRepository.save(post);

        return toPostResponse(post);
    }

    public PostResponse reportPost(Long postId, Long userId, String reason) {
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new RuntimeException("게시글을 찾을 수 없습니다."));

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("사용자를 찾을 수 없습니다."));

        if (postReportRepository.existsByPostPostIdAndUserUserId(postId, userId)) {
            throw new RuntimeException("이미 신고한 게시글입니다.");
        }

        PostReport report = new PostReport();
        report.setPost(post);
        report.setUser(user);
        report.setReason(reason);
        report.setCreatedAt(LocalDateTime.now());
        postReportRepository.save(report);

        post.setReportCount(post.getReportCount() + 1);
        postRepository.save(post);

        return toPostResponse(post);
    }

    private PostResponse toPostResponse(Post post) {
        List<CommentResponse> comments = commentRepository
                .findByPostPostIdAndDeletedFalseOrderByCreatedAtAsc(post.getPostId())
                .stream()
                .map(this::toCommentResponse)
                .toList();

        return new PostResponse(
                post.getPostId(),
                post.getTitle(),
                post.getContent(),
                post.getCategory(),
                post.getUser().getName(),
                formatDate(post.getCreatedAt()),
                post.getViewCount(),
                post.getLikeCount(),
                false,
                null,
                comments);
    }

    private CommentResponse toCommentResponse(Comment comment) {
        return new CommentResponse(
                comment.getCommentId(),
                comment.getUser().getName(),
                comment.getContent(),
                formatDate(comment.getCreatedAt()),
                false);
    }

    private String formatDate(LocalDateTime dateTime) {
        if (dateTime == null)
            return "";
        return dateTime.format(DateTimeFormatter.ofPattern("yyyy. MM. dd."));
    }
}