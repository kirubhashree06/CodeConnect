package com.codeconnect.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import com.codeconnect.entity.Discussion;
import com.codeconnect.entity.DiscussionReply;
import com.codeconnect.entity.User;
import com.codeconnect.enums.UserRole;
import com.codeconnect.exception.BadRequestException;
import com.codeconnect.exception.ForbiddenException;
import com.codeconnect.repository.*;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class DiscussionServiceTest {

    @Mock private DiscussionRepository discussionRepository;
    @Mock private DiscussionReplyRepository replyRepository;
    @Mock private UserRepository userRepository;
    @Mock private TagService tagService;
    @Mock private NotificationService notificationService;
    @Mock private ActivityLogService activityLogService;

    @InjectMocks private DiscussionService discussionService;

    @Test
    void deleteReply_wrongDiscussion_throwsBadRequest() {
        Discussion d = new Discussion();
        d.setId(1L);
        DiscussionReply reply = new DiscussionReply();
        reply.setId(10L);
        reply.setDiscussion(d);
        when(replyRepository.findById(10L)).thenReturn(Optional.of(reply));

        assertThrows(BadRequestException.class, () ->
            discussionService.deleteReply(999L, 10L, 5L, UserRole.DEVELOPER)
        );
        verify(replyRepository, never()).delete(any());
    }

    @Test
    void deleteReply_nonOwnerDeveloper_throwsForbidden() {
        Discussion d = new Discussion();
        d.setId(1L);
        User owner = new User();
        owner.setId(5L);
        DiscussionReply reply = new DiscussionReply();
        reply.setId(10L);
        reply.setDiscussion(d);
        reply.setAuthor(owner);
        when(replyRepository.findById(10L)).thenReturn(Optional.of(reply));

        assertThrows(ForbiddenException.class, () ->
            discussionService.deleteReply(1L, 10L, 6L, UserRole.DEVELOPER)
        );
        verify(replyRepository, never()).delete(any());
    }

    @Test
    void deleteReply_ownerOrAdmin_deletesReply() {
        Discussion d = new Discussion();
        d.setId(1L);
        User owner = new User();
        owner.setId(5L);
        DiscussionReply reply = new DiscussionReply();
        reply.setId(10L);
        reply.setDiscussion(d);
        reply.setAuthor(owner);
        when(replyRepository.findById(10L)).thenReturn(Optional.of(reply));

        discussionService.deleteReply(1L, 10L, 5L, UserRole.DEVELOPER);
        verify(replyRepository).delete(reply);
    }
}
