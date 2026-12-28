package com.codeconnect.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import com.codeconnect.entity.Notification;
import com.codeconnect.entity.User;
import com.codeconnect.enums.NotificationType;
import com.codeconnect.exception.ForbiddenException;
import com.codeconnect.repository.NotificationRepository;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class NotificationServiceTest {

    @Mock
    private NotificationRepository notificationRepository;

    @InjectMocks
    private NotificationService notificationService;

    private User recipient;
    private User actor;

    @BeforeEach
    void setUp() {
        recipient = new User();
        recipient.setId(1L);
        recipient.setName("Recipient");
        actor = new User();
        actor.setId(2L);
        actor.setName("Actor");
    }

    @Test
    void create_enabledPreference_savesNotification() {
        recipient.setNotifAnswers(true);
        notificationService.create(recipient, actor, NotificationType.ANSWER, "Title", "Body", "/questions/1");
        verify(notificationRepository).save(any(Notification.class));
    }

    @Test
    void create_disabledPreference_suppressesNotification() {
        recipient.setNotifAnswers(false);
        notificationService.create(recipient, actor, NotificationType.ANSWER, "Title", "Body", "/questions/1");
        recipient.setNotifComments(false);
        notificationService.create(recipient, actor, NotificationType.COMMENT, "Title", "Body", "/snippets/1");
        recipient.setNotifLikes(false);
        notificationService.create(recipient, actor, NotificationType.LIKE, "Title", "Body", "/snippets/1");
        recipient.setNotifBookmarks(false);
        notificationService.create(recipient, actor, NotificationType.BOOKMARK, "Title", "Body", "/snippets/1");
        recipient.setNotifTeamUpdates(false);
        notificationService.create(recipient, actor, NotificationType.TEAM, "Title", "Body", "/discussions");
        recipient.setNotifAnnouncements(false);
        notificationService.create(recipient, actor, NotificationType.ANNOUNCEMENT, "Title", "Body", "/discussions");

        verify(notificationRepository, never()).save(any(Notification.class));
    }

    @Test
    void create_nullRecipientOrTypeOrSelfActor_isNoOp() {
        notificationService.create(null, actor, NotificationType.ANSWER, "Title", "Body", "/q/1");
        notificationService.create(recipient, actor, null, "Title", "Body", "/q/1");
        notificationService.create(recipient, recipient, NotificationType.ANSWER, "Title", "Body", "/q/1");
        verify(notificationRepository, never()).save(any(Notification.class));
    }

    @Test
    void markRead_otherUserNotification_throwsForbidden() {
        Notification n = new Notification();
        n.setId(5L);
        n.setRecipient(recipient);
        when(notificationRepository.findById(5L)).thenReturn(Optional.of(n));

        assertThrows(ForbiddenException.class, () -> notificationService.markRead(5L, 999L));
        verify(notificationRepository, never()).save(any(Notification.class));
    }

    @Test
    void getMyNotifications_unreadOnly_usesUnreadQuery() {
        Notification unread = new Notification();
        unread.setId(10L);
        unread.setRecipient(recipient);
        unread.setType(NotificationType.ANSWER);
        unread.setTitle("Unread");
        unread.setMessage("Body");
        unread.setRead(false);
        when(notificationRepository.findByRecipientIdAndReadFalseOrderByCreatedAtDesc(1L))
            .thenReturn(List.of(unread));

        var results = notificationService.getMyNotifications(1L, true);
        assertEquals(1, results.size());
        assertFalse(results.get(0).read());
        verify(notificationRepository).findByRecipientIdAndReadFalseOrderByCreatedAtDesc(1L);
    }
}
