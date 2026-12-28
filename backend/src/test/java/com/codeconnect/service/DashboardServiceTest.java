package com.codeconnect.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

import com.codeconnect.exception.BadRequestException;
import com.codeconnect.repository.*;
import java.time.Instant;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;

@ExtendWith(MockitoExtension.class)
class DashboardServiceTest {

    @Mock
    private UserRepository userRepository;
    @Mock
    private SnippetRepository snippetRepository;
    @Mock
    private QuestionRepository questionRepository;
    @Mock
    private AnswerRepository answerRepository;
    @Mock
    private DiscussionRepository discussionRepository;
    @Mock
    private ReportRepository reportRepository;
    @Mock
    private CategoryRepository categoryRepository;
    @Mock
    private ActivityLogRepository activityLogRepository;

    @InjectMocks
    private DashboardService dashboardService;

    @Test
    void searchPlatformActivity_startAfterEnd_throwsBadRequest() {
        Instant start = Instant.parse("2026-12-28T10:00:00Z");
        Instant end = Instant.parse("2026-12-27T10:00:00Z");

        assertThrows(BadRequestException.class, () ->
            dashboardService.searchPlatformActivity(null, null, null, start, end, PageRequest.of(0, 10))
        );
        verify(activityLogRepository, never()).findAll(any(Specification.class), any(Pageable.class));
    }

    @Test
    void searchPlatformActivity_validFilters_delegatesToSpecificationRepository() {
        Pageable pageable = PageRequest.of(0, 10);
        when(activityLogRepository.findAll(any(Specification.class), eq(pageable))).thenReturn(Page.empty());

        var result = dashboardService.searchPlatformActivity(
            1L, "LOGIN", "USER",
            Instant.parse("2026-12-01T00:00:00Z"),
            Instant.parse("2026-12-31T23:59:59Z"),
            pageable
        );

        assertTrue(result.isEmpty());
        verify(activityLogRepository).findAll(any(Specification.class), eq(pageable));
    }
}
