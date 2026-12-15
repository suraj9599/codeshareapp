
package com.codeshare.backend.dto;

import lombok.Data;

@Data
public class CodeChangeMessage {

    private String shareId;
    private String code;
    private String language;
}
