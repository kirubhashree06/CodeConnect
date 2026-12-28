package com.codeconnect.service;

import com.codeconnect.dto.AuthDtos;
import com.codeconnect.dto.CollaborationDtos;
import com.codeconnect.entity.ActivityLog;
import com.codeconnect.entity.User;
import com.codeconnect.enums.QuestionStatus;
import com.codeconnect.enums.ReportStatus;
import com.codeconnect.enums.SnippetStatus;
import com.codeconnect.enums.UserRole;
import com.codeconnect.enums.UserStatus;
import com.codeconnect.exception.BadRequestException;
import com.codeconnect.exception.ResourceNotFoundException;
import com.codeconnect.mapper.DtoMapper;
import com.codeconnect.repository.*;
import jakarta.persistence.criteria.Predicate;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DashboardService {

    private final UserRepository userRepository;
    private final SnippetRepository snippetRepository;
    private final QuestionRepository questionRepository;
    private final AnswerRepository answerRepository;
    private final DiscussionRepository discussionRepository;
    private final ReportRepository reportRepository;
    private final CategoryRepository categoryRepository;
    private final ActivityLogRepository activityLogRepository;

    public DashboardService(
        UserRepository userRepository,
        SnippetRepository snippetRepository,
        QuestionRepository questionRepository,
        AnswerRepository answerRepository,
        DiscussionRepository discussionRepository,
        ReportRepository reportRepository,
        CategoryRepository categoryRepository,
        ActivityLogRepository activityLogRepository
    ) {
        this.userRepository = userRepository;
        this.snippetRepository = snippetRepository;
        this.questionRepository = questionRepository;
        this.answerRepository = answerRepository;
        this.discussionRepository = discussionRepository;
        this.reportRepository = reportRepository;
        this.categoryRepository = categoryRepository;
        this.activityLogRepository = activityLogRepository;
    }

    @Transactional(readOnly = true)
    public CollaborationDtos.AdminDashboardResponse getAdminDashboard() {
        return new CollaborationDtos.AdminDashboardResponse(
            userRepository.count(),
            userRepository.countByStatus(UserStatus.ACTIVE),
            snippetRepository.count(),
            snippetRepository.countByStatus(SnippetStatus.PUBLISHED),
            questionRepository.count(),
            questionRepository.countByStatus(QuestionStatus.ANSWERED),
            answerRepository.count(),
            answerRepository.countByAcceptedTrue(),
            discussionRepository.count(),
            reportRepository.countByStatus(ReportStatus.PENDING),
            categoryRepository.count()
        );
    }

    @Transactional(readOnly = true)
    public CollaborationDtos.AdminAnalyticsResponse getAdminAnalytics() {
        Map<String, Long> byLang = new LinkedHashMap<>();
        for (Object[] row : snippetRepository.countByLanguagePublished()) {
            byLang.put(String.valueOf(row[0]), ((Number) row[1]).longValue());
        }
        Map<String, Long> byRole = new LinkedHashMap<>();
        for (UserRole role : UserRole.values()) {
            byRole.put(role.name(), userRepository.countByRole(role));
        }
        Map<String, Long> byStatus = new LinkedHashMap<>();
        for (ReportStatus status : ReportStatus.values()) {
            byStatus.put(status.name(), reportRepository.countByStatus(status));
        }
        return new CollaborationDtos.AdminAnalyticsResponse(
            byLang,
            byRole,
            byStatus,
            questionRepository.countByStatus(QuestionStatus.OPEN),
            questionRepository.countByStatus(QuestionStatus.ANSWERED),
            snippetRepository.countByStatus(SnippetStatus.FLAGGED)
        );
    }

    @Transactional(readOnly = true)
    public List<CollaborationDtos.ActivityLogResponse> getPlatformActivity(int limit) {
        return activityLogRepository.findAllByOrderByCreatedAtDesc(PageRequest.of(0, Math.min(limit, 100))).stream()
            .map(DtoMapper::toActivityLogResponse)
            .toList();
    }

    @Transactional(readOnly = true)
    public Page<CollaborationDtos.ActivityLogResponse> searchPlatformActivity(
        Long userId,
        String action,
        String targetType,
        Instant startDate,
        Instant endDate,
        Pageable pageable
    ) {
        if (startDate != null && endDate != null && startDate.isAfter(endDate)) {
            throw new BadRequestException("startDate must not be after endDate.");
        }
        Specification<ActivityLog> spec = (root, cq, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (userId != null) {
                predicates.add(cb.equal(root.get("user").get("id"), userId));
            }
            if (action != null && !action.isBlank()) {
                predicates.add(cb.equal(cb.upper(root.get("action")), action.trim().toUpperCase()));
            }
            if (targetType != null && !targetType.isBlank()) {
                predicates.add(cb.equal(cb.upper(root.get("targetType")), targetType.trim().toUpperCase()));
            }
            if (startDate != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("createdAt"), startDate));
            }
            if (endDate != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("createdAt"), endDate));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };
        return activityLogRepository.findAll(spec, pageable).map(DtoMapper::toActivityLogResponse);
    }

    @Transactional(readOnly = true)
    public CollaborationDtos.LeaderDashboardResponse getLeaderDashboard(Long leaderId) {
        String team = getTeamName(leaderId);
        long pendingReports = reportRepository.countByStatusAndReporterTeamIgnoreCase(ReportStatus.PENDING, team);
        return new CollaborationDtos.LeaderDashboardResponse(
            team,
            userRepository.countByTeamIgnoreCase(team),
            userRepository.countByTeamIgnoreCaseAndStatus(team, UserStatus.ACTIVE),
            snippetRepository.countByAuthorTeamIgnoreCase(team),
            questionRepository.countByAuthorTeamIgnoreCase(team),
            questionRepository.countByAuthorTeamIgnoreCaseAndStatus(team, QuestionStatus.OPEN),
            answerRepository.countByAuthorTeamIgnoreCase(team),
            discussionRepository.countByAuthorTeamIgnoreCase(team),
            pendingReports
        );
    }

    @Transactional(readOnly = true)
    public List<AuthDtos.UserResponse> getTeamMembers(Long leaderId) {
        String team = getTeamName(leaderId);
        return userRepository.findByTeamIgnoreCaseOrderByNameAsc(team).stream()
            .map(DtoMapper::toUserResponse)
            .toList();
    }

    @Transactional(readOnly = true)
    public List<CollaborationDtos.MemberContributionResponse> getTeamContributions(Long leaderId) {
        String team = getTeamName(leaderId);
        Map<Long, Long> snippetCounts = toCountMap(snippetRepository.countGroupedByAuthorForTeam(team));
        Map<Long, Long> questionCounts = toCountMap(questionRepository.countGroupedByAuthorForTeam(team));
        Map<Long, Long> answerCounts = toCountMap(answerRepository.countGroupedByAuthorForTeam(team));
        return userRepository.findByTeamIgnoreCaseOrderByNameAsc(team).stream()
            .map(u -> {
                long sn = snippetCounts.getOrDefault(u.getId(), 0L);
                long q = questionCounts.getOrDefault(u.getId(), 0L);
                long a = answerCounts.getOrDefault(u.getId(), 0L);
                return new CollaborationDtos.MemberContributionResponse(
                    u.getId(), u.getName(), u.getDesignation(), sn, q, a, sn + q + a
                );
            })
            .sorted(Comparator.comparingLong(CollaborationDtos.MemberContributionResponse::totalContributions).reversed())
            .toList();
    }

    private Map<Long, Long> toCountMap(List<Object[]> rows) {
        Map<Long, Long> map = new HashMap<>();
        if (rows == null) return map;
        for (Object[] row : rows) {
            if (row[0] instanceof Number id && row[1] instanceof Number cnt) {
                map.put(id.longValue(), cnt.longValue());
            }
        }
        return map;
    }

    @Transactional(readOnly = true)
    public CollaborationDtos.LeaderAnalyticsResponse getLeaderAnalytics(Long leaderId) {
        String team = getTeamName(leaderId);
        Map<String, Long> byLang = new LinkedHashMap<>();
        for (Object[] row : snippetRepository.countByLanguageForTeam(team)) {
            byLang.put(String.valueOf(row[0]), ((Number) row[1]).longValue());
        }
        return new CollaborationDtos.LeaderAnalyticsResponse(
            team,
            byLang,
            getTeamContributions(leaderId)
        );
    }

    @Transactional(readOnly = true)
    public List<CollaborationDtos.ReportResponse> getLeaderReviewQueue(Long leaderId) {
        String team = getTeamName(leaderId);
        return reportRepository.findByReporterTeamIgnoreCaseOrderByCreatedAtDesc(team).stream()
            .map(DtoMapper::toReportResponse)
            .toList();
    }

    private String getTeamName(Long leaderId) {
        User leader = userRepository.findById(leaderId)
            .orElseThrow(() -> new ResourceNotFoundException("User not found: " + leaderId));
        return leader.getTeam();
    }
}
