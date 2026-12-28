package com.codeconnect.repository;

import com.codeconnect.entity.DiscussionReply;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DiscussionReplyRepository extends JpaRepository<DiscussionReply, Long> {
    List<DiscussionReply> findByDiscussionIdOrderByCreatedAtAsc(Long discussionId);
}
