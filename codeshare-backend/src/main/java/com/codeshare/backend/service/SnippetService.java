
package com.codeshare.backend.service;

import com.codeshare.backend.dto.CreateSnippetRequest;
import com.codeshare.backend.dto.PublicSnippetResponse;
import com.codeshare.backend.dto.SnippetResponse;
import com.codeshare.backend.model.CodeSnippet;
import com.codeshare.backend.model.User;
import com.codeshare.backend.repository.CodeSnippetRepository;
import com.codeshare.backend.repository.UserRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Base64;
import java.util.List;
import java.util.Locale;

@Service
@RequiredArgsConstructor
public class SnippetService {

    private final CodeSnippetRepository snippetRepository;
    private final UserRepository userRepository;

    private static final SecureRandom SECURE_RANDOM = new SecureRandom();

    private static final String BASE_URL = "http://localhost:5173";

    // Create a BASIC or VIEW_ONLY snippet.
    public SnippetResponse createSnippet(
            CreateSnippetRequest request,
            Authentication authentication) {

        String requestedMode = request.getShareMode() == null
                || request.getShareMode().isBlank()
                ? "BASIC"
                : request.getShareMode().trim().toUpperCase(Locale.ROOT);

        CodeSnippet.ShareMode shareMode;

        try {
            shareMode = CodeSnippet.ShareMode.valueOf(requestedMode);
        } catch (IllegalArgumentException exception) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid sharing mode. Use BASIC or VIEW_ONLY."
            );
        }

        boolean isLoggedIn = authentication != null
                && authentication.isAuthenticated()
                && !(authentication instanceof AnonymousAuthenticationToken);

        String ownerId = null;

        if (isLoggedIn) {
            ownerId = getAuthenticatedUserId(authentication);
        }

        if (shareMode == CodeSnippet.ShareMode.VIEW_ONLY && !isLoggedIn) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Please log in to create a View Only link."
            );
        }

        Instant now = Instant.now();
        Instant expiresAt = now.plus(24, ChronoUnit.HOURS);

        CodeSnippet parentSnippet = null;

        if (shareMode == CodeSnippet.ShareMode.VIEW_ONLY) {

            String parentShareId = request.getParentShareId();

            if (parentShareId == null || parentShareId.isBlank()) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Parent BASIC snippet ID is required for VIEW_ONLY links."
                );
            }

            parentSnippet = getActiveSnippet(parentShareId.trim());

            if (parentSnippet.getShareMode() != CodeSnippet.ShareMode.BASIC) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "VIEW_ONLY links must reference a BASIC snippet."
                );
            }

            // Only the owner can create VIEW_ONLY links
            // from a registered user's BASIC snippet.
            // Guest-created BASIC snippets have no owner.
            if (parentSnippet.getOwnerId() != null
                    && !parentSnippet.getOwnerId().equals(ownerId)) {

                throw new ResponseStatusException(
                        HttpStatus.FORBIDDEN,
                        "Only the owner can create a VIEW_ONLY link for this snippet."
                );
            }

            // A VIEW_ONLY link must not outlive its parent.
            if (parentSnippet.getExpiresAt() != null
                    && parentSnippet.getExpiresAt().isBefore(expiresAt)) {
                expiresAt = parentSnippet.getExpiresAt();
            }
        }

        String shareId = generateUniqueShareId();

        CodeSnippet snippet = CodeSnippet.builder()
                .shareId(shareId)
                .title(request.getTitle() == null || request.getTitle().isBlank()
                        ? "Untitled Snippet"
                        : request.getTitle().trim())
                .code(parentSnippet != null
                        ? parentSnippet.getCode()
                        : request.getCode())
                .language(parentSnippet != null
                        ? parentSnippet.getLanguage()
                        : request.getLanguage().trim().toLowerCase(Locale.ROOT))
                .ownerId(ownerId)
                .shareMode(shareMode)
                .parentShareId(parentSnippet != null
                        ? parentSnippet.getShareId()
                        : null)
                .createdAt(now)
                .expiresAt(expiresAt)
                .expired(false)
                .build();

        CodeSnippet savedSnippet = snippetRepository.save(snippet);

        return toSnippetResponse(savedSnippet);
    }

    // Publicly retrieve a BASIC or VIEW_ONLY snippet.
    public PublicSnippetResponse getPublicSnippet(String shareId) {

        CodeSnippet snippet = getActiveSnippet(shareId);

        CodeSnippet sourceSnippet = snippet;

        if (snippet.getShareMode() == CodeSnippet.ShareMode.VIEW_ONLY) {

            if (snippet.getParentShareId() == null
                    || snippet.getParentShareId().isBlank()) {
                throw new ResponseStatusException(
                        HttpStatus.GONE,
                        "The original code snippet is no longer available."
                );
            }

            sourceSnippet = getActiveSnippet(snippet.getParentShareId());
        }

        return PublicSnippetResponse.builder()
                .shareId(snippet.getShareId())
                .parentShareId(snippet.getParentShareId())
                .title(sourceSnippet.getTitle())
                .code(sourceSnippet.getCode())
                .language(sourceSnippet.getLanguage())
                .shareMode(snippet.getShareMode().name())
                .createdAt(snippet.getCreatedAt())
                .expiresAt(snippet.getExpiresAt())
                .build();
    }

    // Get all snippets belonging to the authenticated user.
    public List<SnippetResponse> getMySnippets(
            Authentication authentication) {

        String ownerId = getAuthenticatedUserId(authentication);

        return snippetRepository
                .findByOwnerIdOrderByCreatedAtDesc(ownerId)
                .stream()
                .map(this::toSnippetResponse)
                .toList();
    }

    // Delete a snippet only if it belongs to the authenticated user.
    public void deleteMySnippet(
            String shareId,
            Authentication authentication) {

        String ownerId = getAuthenticatedUserId(authentication);

        CodeSnippet snippet = snippetRepository
                .findByShareIdAndOwnerId(shareId, ownerId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Snippet not found or you do not have permission to delete it."
                ));

        // If deleting a BASIC snippet, delete its linked VIEW_ONLY aliases.
        if (snippet.getShareMode() == CodeSnippet.ShareMode.BASIC) {

            List<CodeSnippet> linkedSnippets =
                    snippetRepository.findByParentShareId(shareId);

            if (!linkedSnippets.isEmpty()) {
                snippetRepository.deleteAll(linkedSnippets);
            }
        }

        snippetRepository.delete(snippet);
    }

    // Save collaborative edits to a BASIC snippet.
    public CodeSnippet saveCodeChange(
            String shareId,
            String code,
            String language) {

        if (code == null || code.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Code cannot be empty."
            );
        }

        if (code.length() > 100000) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Code cannot exceed 100000 characters."
            );
        }

        if (language == null || language.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Programming language is required."
            );
        }

        CodeSnippet snippet = getActiveSnippet(shareId);

        if (snippet.getShareMode() != CodeSnippet.ShareMode.BASIC) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "This snippet does not allow collaborative editing."
            );
        }

        snippet.setCode(code);
        snippet.setLanguage(language.trim().toLowerCase(Locale.ROOT));

        return snippetRepository.save(snippet);
    }

    // Get the authenticated user's MongoDB ID.
    private String getAuthenticatedUserId(Authentication authentication) {

        boolean isLoggedIn = authentication != null
                && authentication.isAuthenticated()
                && !(authentication instanceof AnonymousAuthenticationToken);

        if (!isLoggedIn) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Please log in to perform this action."
            );
        }

        User user = userRepository
                .findByEmailIgnoreCase(authentication.getName())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "User session is invalid."
                ));

        return user.getId();
    }

    // Convert a snippet into the dashboard response.

    private SnippetResponse toSnippetResponse(CodeSnippet snippet) {

        return SnippetResponse.builder()
                .shareId(snippet.getShareId())
                .title(snippet.getTitle())
                .language(snippet.getLanguage())
                .code(snippet.getCode())
                .shareUrl(BASE_URL + "/s/" + snippet.getShareId())
                .createdAt(snippet.getCreatedAt())
                .expiresAt(snippet.getExpiresAt())
                .shareMode(snippet.getShareMode().name())
                .build();
    }


    private CodeSnippet getActiveSnippet(String shareId) {

        CodeSnippet snippet = snippetRepository.findByShareId(shareId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Code snippet not found."
                ));

        if (snippet.isExpired()
                || (snippet.getExpiresAt() != null
                && !snippet.getExpiresAt().isAfter(Instant.now()))) {

            throw new ResponseStatusException(
                    HttpStatus.GONE,
                    "This code snippet has expired."
            );
        }

        return snippet;
    }

    private String generateUniqueShareId() {

        String shareId;

        do {
            byte[] randomBytes = new byte[9];
            SECURE_RANDOM.nextBytes(randomBytes);

            shareId = Base64.getUrlEncoder()
                    .withoutPadding()
                    .encodeToString(randomBytes);

        } while (snippetRepository.existsByShareId(shareId));

        return shareId;
    }
}
