package com.codeconnect.repository;

import com.codeconnect.entity.Answer;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AnswerRepository extends JpaRepository<Answer, Long> {
    List<Answer> findByQuestionIdOrderByAcceptedDescHelpfulVotesDescCreatedAtAsc(Long questionId);
    long countByQuestionId(Long questionId);
    long countByAuthorId(Long authorId);
    long countByAcceptedTrue();
    long countByAuthorTeamIgnoreCase(String team);
}
