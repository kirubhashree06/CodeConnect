package com.codeconnect.repository;

import com.codeconnect.entity.Question;
import com.codeconnect.enums.QuestionStatus;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface QuestionRepository extends JpaRepository<Question, Long>, JpaSpecificationExecutor<Question> {
    long countByStatus(QuestionStatus status);
    long countByAuthorId(Long authorId);
    long countByAuthorTeamIgnoreCase(String team);
    long countByAuthorTeamIgnoreCaseAndStatus(String team, QuestionStatus status);
    List<Question> findByAuthorTeamIgnoreCaseOrderByCreatedAtDesc(String team);

    @Query("SELECT q.author.id, COUNT(q) FROM Question q WHERE LOWER(q.author.team) = LOWER(:team) GROUP BY q.author.id")
    List<Object[]> countGroupedByAuthorForTeam(@Param("team") String team);
}
