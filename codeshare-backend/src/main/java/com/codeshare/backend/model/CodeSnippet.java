
package com.codeshare.backend.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "code_snippets")
public class CodeSnippet {

    @Id
    private String id;

    @Indexed(unique = true)
    private String shareId;

    // Original BASIC snippet ID for linked VIEW_ONLY snippets.
    // Null for regular BASIC snippets.
    private String parentShareId;

    private String title;

    private String code;

    private String language;

    // Registered user's MongoDB ID.
    // Null for guest-created snippets.
    private String ownerId;

    @Builder.Default
    private ShareMode shareMode = ShareMode.BASIC;

    @Builder.Default
    private boolean collaborative = false;

    private Instant createdAt;

    private Instant expiresAt;

    @Builder.Default
    private boolean expired = false;

    public enum ShareMode {
        BASIC,
        VIEW_ONLY
    }
}
