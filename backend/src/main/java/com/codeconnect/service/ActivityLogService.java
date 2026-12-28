package com.codeconnect.service;

import com.codeconnect.entity.ActivityLog;
import com.codeconnect.entity.User;
import com.codeconnect.repository.ActivityLogRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ActivityLogService {

    private final ActivityLogRepository activityLogRepository;

    public ActivityLogService(ActivityLogRepository activityLogRepository) {
        this.activityLogRepository = activityLogRepository;
    }

    @Transactional
    public void record(User user, String action, String targetType, Long targetId, String details) {
        ActivityLog entry = new ActivityLog();
        entry.setUser(user);
        entry.setAction(action);
        entry.setTargetType(targetType);
        entry.setTargetId(targetId);
        entry.setDetails(details);
        activityLogRepository.save(entry);
    }
}
