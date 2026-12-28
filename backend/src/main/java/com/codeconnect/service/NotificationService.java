package com.codeconnect.service;

import com.codeconnect.dto.CollaborationDtos;
import com.codeconnect.entity.Notification;
import com.codeconnect.entity.User;
import com.codeconnect.enums.NotificationType;
import com.codeconnect.exception.ForbiddenException;
import com.codeconnect.exception.ResourceNotFoundException;
import com.codeconnect.mapper.DtoMapper;
import com.codeconnect.repository.NotificationRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;

    public NotificationService(NotificationRepository notificationRepository) {
        this.notificationRepository = notificationRepository;
    }

    @Transactional
    public void create(User recipient, User actor, NotificationType type, String title, String message, String targetPath) {
        if (recipient == null || type == null) return;
        if (actor != null && actor.getId() != null && actor.getId().equals(recipient.getId())) return;
        if (!isEnabledForRecipient(recipient, type)) return;
        Notification n = new Notification();
        n.setRecipient(recipient);
        n.setActor(actor);
        n.setType(type);
        n.setTitle(title);
        n.setMessage(message);
        n.setTargetPath(targetPath);
        n.setRead(false);
        notificationRepository.save(n);
    }

    private boolean isEnabledForRecipient(User recipient, NotificationType type) {
        return switch (type) {
            case ANSWER -> recipient.isNotifAnswers();
            case COMMENT -> recipient.isNotifComments();
            case LIKE -> recipient.isNotifLikes();
            case BOOKMARK -> recipient.isNotifBookmarks();
            case TEAM -> recipient.isNotifTeamUpdates();
            case ANNOUNCEMENT -> recipient.isNotifAnnouncements();
        };
    }

    @Transactional(readOnly = true)
    public List<CollaborationDtos.NotificationResponse> getMyNotifications(Long userId) {
        return getMyNotifications(userId, false);
    }

    @Transactional(readOnly = true)
    public List<CollaborationDtos.NotificationResponse> getMyNotifications(Long userId, boolean unreadOnly) {
        List<Notification> items = unreadOnly
            ? notificationRepository.findByRecipientIdAndReadFalseOrderByCreatedAtDesc(userId)
            : notificationRepository.findByRecipientIdOrderByCreatedAtDesc(userId);
        return items.stream()
            .map(DtoMapper::toNotificationResponse)
            .toList();
    }

    @Transactional(readOnly = true)
    public long getUnreadCount(Long userId) {
        return notificationRepository.countByRecipientIdAndReadFalse(userId);
    }

    @Transactional
    public CollaborationDtos.NotificationResponse markRead(Long notificationId, Long currentUserId) {
        Notification n = notificationRepository.findById(notificationId)
            .orElseThrow(() -> new ResourceNotFoundException("Notification not found: " + notificationId));
        if (!n.getRecipient().getId().equals(currentUserId)) {
            throw new ForbiddenException("You can only manage your own notifications.");
        }
        n.setRead(true);
        return DtoMapper.toNotificationResponse(notificationRepository.save(n));
    }

    @Transactional
    public int markAllRead(Long currentUserId) {
        return notificationRepository.markAllReadByRecipientId(currentUserId);
    }

    @Transactional
    public int clearAll(Long currentUserId) {
        return notificationRepository.deleteAllByRecipientId(currentUserId);
    }
}
