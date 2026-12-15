
package com.codeshare.backend.repository;

import com.codeshare.backend.model.CodeSnippet;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface CodeSnippetRepository extends MongoRepository<CodeSnippet, String> {

    Optional<CodeSnippet> findByShareId(String shareId);

    boolean existsByShareId(String shareId);

    // Fetch all snippets owned by a registered user.
    List<CodeSnippet> findByOwnerIdOrderByCreatedAtDesc(String ownerId);

    // Find a snippet only when it belongs to the specified user.
    Optional<CodeSnippet> findByShareIdAndOwnerId(
            String shareId,
            String ownerId
    );

    // Find VIEW_ONLY links associated with a BASIC snippet.
    List<CodeSnippet> findByParentShareId(String parentShareId);
}
