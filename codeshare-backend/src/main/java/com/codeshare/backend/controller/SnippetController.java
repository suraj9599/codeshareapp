
package com.codeshare.backend.controller;

import com.codeshare.backend.dto.CreateSnippetRequest;
import com.codeshare.backend.dto.PublicSnippetResponse;
import com.codeshare.backend.dto.SnippetResponse;
import com.codeshare.backend.service.SnippetService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/snippets")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173")
public class SnippetController {

    private final SnippetService snippetService;

    @PostMapping
    public ResponseEntity<SnippetResponse> createSnippet(
            @Valid @RequestBody CreateSnippetRequest request,
            Authentication authentication) {

        SnippetResponse response =
                snippetService.createSnippet(request, authentication);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    // Get all snippets belonging to the logged-in user.
    @GetMapping("/mine")
    public ResponseEntity<List<SnippetResponse>> getMySnippets(
            Authentication authentication) {

        List<SnippetResponse> snippets =
                snippetService.getMySnippets(authentication);

        return ResponseEntity.ok(snippets);
    }

    // Delete a snippet belonging to the logged-in user.
    @DeleteMapping("/{shareId}")
    public ResponseEntity<Void> deleteMySnippet(
            @PathVariable String shareId,
            Authentication authentication) {

        snippetService.deleteMySnippet(shareId, authentication);

        return ResponseEntity.noContent().build();
    }

    // Publicly retrieve a shared snippet.
    @GetMapping("/{shareId}")
    public ResponseEntity<PublicSnippetResponse> getPublicSnippet(
            @PathVariable String shareId) {

        PublicSnippetResponse response =
                snippetService.getPublicSnippet(shareId);

        return ResponseEntity.ok(response);
    }
}
