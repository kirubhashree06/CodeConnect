package com.codeconnect.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import com.codeconnect.dto.CollaborationDtos;
import com.codeconnect.entity.Bookmark;
import com.codeconnect.entity.User;
import com.codeconnect.enums.ContentType;
import com.codeconnect.exception.BadRequestException;
import com.codeconnect.exception.ConflictException;
import com.codeconnect.exception.ForbiddenException;
import com.codeconnect.exception.ResourceNotFoundException;
import com.codeconnect.repository.*;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class BookmarkServiceTest {

    @Mock private BookmarkRepository bookmarkRepository;
    @Mock private UserRepository userRepository;
    @Mock private SnippetRepository snippetRepository;
    @Mock private QuestionRepository questionRepository;
    @Mock private KnowledgeArticleRepository articleRepository;
    @Mock private DiscussionRepository discussionRepository;

    @InjectMocks private BookmarkService bookmarkService;

    @Test
    void createBookmark_discussion_savesSuccessfully() {
        User user = new User();
        user.setId(1L);
        when(discussionRepository.existsById(12L)).thenReturn(true);
        when(bookmarkRepository.findByUserIdAndTargetTypeAndTargetId(1L, ContentType.DISCUSSION, 12L))
            .thenReturn(Optional.empty());
        when(userRepository.findById(1L)).thenReturn(Optional.of(user));
        when(bookmarkRepository.save(any(Bookmark.class))).thenAnswer(inv -> {
            Bookmark b = inv.getArgument(0);
            b.setId(77L);
            return b;
        });

        var res = bookmarkService.createBookmark(new CollaborationDtos.BookmarkRequest(ContentType.DISCUSSION, 12L), 1L);
        assertEquals(77L, res.id());
        assertEquals(ContentType.DISCUSSION, res.targetType());
        assertEquals(12L, res.targetId());
    }

    @Test
    void createBookmark_missingDiscussion_throwsNotFound() {
        when(discussionRepository.existsById(404L)).thenReturn(false);
        assertThrows(ResourceNotFoundException.class, () ->
            bookmarkService.createBookmark(new CollaborationDtos.BookmarkRequest(ContentType.DISCUSSION, 404L), 1L)
        );
    }

    @Test
    void createBookmark_unsupportedType_throwsBadRequest() {
        assertThrows(BadRequestException.class, () ->
            bookmarkService.createBookmark(new CollaborationDtos.BookmarkRequest(ContentType.ANSWER, 1L), 1L)
        );
    }

    @Test
    void createBookmark_duplicate_throwsConflict() {
        when(discussionRepository.existsById(12L)).thenReturn(true);
        when(bookmarkRepository.findByUserIdAndTargetTypeAndTargetId(1L, ContentType.DISCUSSION, 12L))
            .thenReturn(Optional.of(new Bookmark()));
        assertThrows(ConflictException.class, () ->
            bookmarkService.createBookmark(new CollaborationDtos.BookmarkRequest(ContentType.DISCUSSION, 12L), 1L)
        );
    }

    @Test
    void deleteBookmark_otherUser_throwsForbidden() {
        User owner = new User();
        owner.setId(1L);
        Bookmark b = new Bookmark();
        b.setId(5L);
        b.setUser(owner);
        when(bookmarkRepository.findById(5L)).thenReturn(Optional.of(b));
        assertThrows(ForbiddenException.class, () -> bookmarkService.deleteBookmark(5L, 2L));
        verify(bookmarkRepository, never()).delete(any());
    }
}
