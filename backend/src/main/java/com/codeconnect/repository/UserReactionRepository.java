package com.codeconnect.repository;

import com.codeconnect.entity.UserReaction;
import com.codeconnect.enums.ContentType;
import com.codeconnect.enums.ReactionType;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserReactionRepository extends JpaRepository<UserReaction, Long> {
    Optional<UserReaction> findByUserIdAndTargetTypeAndTargetIdAndReactionType(
        Long userId,
        ContentType targetType,
        Long targetId,
        ReactionType reactionType
    );
}
