
package com.codeshare.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SnippetResponse {

    private String shareId;

    private String title;

    private String language;

    private String code;

    private String shareUrl;

    private Instant createdAt;

    private Instant expiresAt;

    private String shareMode;
}
