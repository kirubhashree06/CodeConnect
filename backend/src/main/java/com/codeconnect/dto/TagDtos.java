package com.codeconnect.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.Instant;

public final class TagDtos {

    private TagDtos() {}

    public record TagRequest(
        @NotBlank(message = "Tag name is required") @Size(max = 80) String name,
        @Size(max = 255) String description
    ) {}

    public record TagResponse(
        Long id,
        String name,
        String slug,
        String description,
        Instant createdAt
    ) {}
}
