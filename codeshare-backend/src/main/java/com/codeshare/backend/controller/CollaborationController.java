
package com.codeshare.backend.controller;

import com.codeshare.backend.dto.CodeChangeMessage;
import com.codeshare.backend.model.CodeSnippet;
import com.codeshare.backend.service.SnippetService;

import lombok.RequiredArgsConstructor;

import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

@Controller
@RequiredArgsConstructor
public class CollaborationController {

    private final SimpMessagingTemplate messagingTemplate;
    private final SnippetService snippetService;

    @MessageMapping("/snippets/{shareId}/edit")
    public void handleCodeChange(
            @DestinationVariable String shareId,
            CodeChangeMessage message) {

        if (message == null) {
            return;
        }

        // Save and validate the edit before broadcasting.
        CodeSnippet savedSnippet = snippetService.saveCodeChange(
                shareId,
                message.getCode(),
                message.getLanguage()
        );

        // Broadcast the saved version to all connected users.
        CodeChangeMessage savedMessage = new CodeChangeMessage();
        savedMessage.setShareId(savedSnippet.getShareId());
        savedMessage.setCode(savedSnippet.getCode());
        savedMessage.setLanguage(savedSnippet.getLanguage());

        messagingTemplate.convertAndSend(
                "/topic/snippets/" + shareId,
                savedMessage
        );
    }
}
