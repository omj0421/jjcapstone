package com.community.community_chat.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class CommentResponse {
    private Long id;
    private String author;
    private String text;
    private String date;
    private boolean isSecret;
}