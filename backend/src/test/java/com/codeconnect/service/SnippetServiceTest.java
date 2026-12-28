package com.codeconnect.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import com.codeconnect.dto.SnippetDtos;
import com.codeconnect.entity.Snippet;
import com.codeconnect.entity.User;
import com.codeconnect.enums.SnippetStatus;
import com.codeconnect.enums.UserRole;
import com.codeconnect.exception.ForbiddenException;
import com.codeconnect.repository.*;
import java.util.Optional;
import java.util.Set;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class SnippetServiceTest {

    @Mock
    private SnippetRepository snippetRepository;
    @Mock
    private CategoryRepository categoryRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private CommentRepository commentRepository;
    @Mock
    private TagService tagService;
    @Mock
    private ActivityLogService activityLogService;

    @InjectMocks
    private SnippetService snippetService;

    @Test
    void updateSnippet_nonOwnerDeveloper_throwsForbidden() {
        User owner = new User();
        owner.setId(10L);
        owner.setName("Owner");

        Snippet snippet = new Snippet();
        snippet.setId(99L);
        snippet.setAuthor(owner);
        snippet.setTitle("Original");
        snippet.setStatus(SnippetStatus.PUBLISHED);

        when(snippetRepository.findById(99L)).thenReturn(Optional.of(snippet));

        SnippetDtos.SnippetRequest req = new SnippetDtos.SnippetRequest(
            "Hacked", "Java", null, null, "desc", null, "code", null, null, Set.of(), SnippetStatus.PUBLISHED
        );

        assertThrows(ForbiddenException.class, () ->
            snippetService.updateSnippet(99L, req, 20L, UserRole.DEVELOPER)
        );
        verify(snippetRepository, never()).save(any());
    }

    @Test
    void deleteSnippet_nonOwnerDeveloper_throwsForbidden() {
        User owner = new User();
        owner.setId(10L);

        Snippet snippet = new Snippet();
        snippet.setId(99L);
        snippet.setAuthor(owner);

        when(snippetRepository.findById(99L)).thenReturn(Optional.of(snippet));

        assertThrows(ForbiddenException.class, () ->
            snippetService.deleteSnippet(99L, 20L, UserRole.DEVELOPER)
        );
        verify(snippetRepository, never()).delete(any(Snippet.class));
    }
}
