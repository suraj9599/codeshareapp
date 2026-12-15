
package com.codeshare.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class CreateSnippetRequest {

    @Size(max = 100, message = "Title cannot exceed 100 characters")
    private String title;

    @NotBlank(message = "Code cannot be empty")
    @Size(max = 100000, message = "Code cannot exceed 100000 characters")
    private String code;

    @NotBlank(message = "Programming language is required")
    private String language;

    private String shareMode = "BASIC";

    // Original BASIC snippet ID for VIEW_ONLY links
    private String parentShareId;
}
