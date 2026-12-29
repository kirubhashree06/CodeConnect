package com.codeconnect.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

import com.codeconnect.entity.Discussion;
import com.codeconnect.entity.User;
import com.codeconnect.repository.*;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;

@ExtendWith(MockitoExtension.class)
class DiscussionSearchServiceTest {

    @Mock private DiscussionRepository discussionRepository;
    @Mock private DiscussionReplyRepository replyRepository;
    @Mock private UserRepository userRepository;
    @Mock private TagService tagService;
    @Mock private NotificationService notificationService;
    @Mock private ActivityLogService activityLogService;

    @InjectMocks private DiscussionService discussionService;

    @Test
    @SuppressWarnings("unchecked")
    void searchDiscussions_delegatesFiltersToSpecificationRepository() {
        User author = new User();
        author.setId(1L);
        author.setName("Lead");
        Discussion d = new Discussion();
        d.setId(10L);
        d.setTitle("RFC 9457");
        d.setChannel("Architecture");
        d.setContent("Standard error responses");
        d.setAuthor(author);

        Pageable pageable = PageRequest.of(0, 10);
        when(discussionRepository.findAll(any(Specification.class), eq(pageable)))
            .thenReturn(new PageImpl<>(List.of(d)));
        when(replyRepository.findByDiscussionIdOrderByCreatedAtAsc(10L)).thenReturn(List.of());

        var result = discussionService.searchDiscussions("Architecture", "RFC", "standards", pageable);

        assertEquals(1, result.getContent().size());
        assertEquals("RFC 9457", result.getContent().get(0).title());
        verify(discussionRepository).findAll(any(Specification.class), eq(pageable));
    }
}
