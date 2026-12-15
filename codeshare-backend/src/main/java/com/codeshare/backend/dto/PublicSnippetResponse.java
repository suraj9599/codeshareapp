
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
public class PublicSnippetResponse {

    private String shareId;
    private String parentShareId;
    private String title;
    private String code;
    private String language;
    private String shareMode;
    private Instant createdAt;
    private Instant expiresAt;
}
