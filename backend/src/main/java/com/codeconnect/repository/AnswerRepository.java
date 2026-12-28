package com.codeconnect.repository;

import com.codeconnect.entity.Answer;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface AnswerRepository extends JpaRepository<Answer, Long> {
    List<Answer> findByQuestionIdOrderByAcceptedDescHelpfulVotesDescCreatedAtAsc(Long questionId);
    long countByQuestionId(Long questionId);
    long countByAuthorId(Long authorId);
    long countByAcceptedTrue();
    long countByAuthorTeamIgnoreCase(String team);

    @Query("SELECT a.author.id, COUNT(a) FROM Answer a WHERE LOWER(a.author.team) = LOWER(:team) GROUP BY a.author.id")
    List<Object[]> countGroupedByAuthorForTeam(@Param("team") String team);
}
