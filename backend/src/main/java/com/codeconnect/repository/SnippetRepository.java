package com.codeconnect.repository;

import com.codeconnect.entity.Snippet;
import com.codeconnect.enums.SnippetStatus;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface SnippetRepository extends JpaRepository<Snippet, Long>, JpaSpecificationExecutor<Snippet> {
    long countByStatus(SnippetStatus status);
    long countByAuthorId(Long authorId);
    long countByCategoryId(Long categoryId);
    long countByAuthorTeamIgnoreCase(String team);
    List<Snippet> findByAuthorTeamIgnoreCaseOrderByCreatedAtDesc(String team);

    @Query("SELECT s.language, COUNT(s) FROM Snippet s WHERE s.status = 'PUBLISHED' GROUP BY s.language ORDER BY COUNT(s) DESC")
    List<Object[]> countByLanguagePublished();

    @Query("SELECT s.language, COUNT(s) FROM Snippet s WHERE LOWER(s.author.team) = LOWER(:team) GROUP BY s.language ORDER BY COUNT(s) DESC")
    List<Object[]> countByLanguageForTeam(@Param("team") String team);

    @Query("SELECT s.author.id, COUNT(s) FROM Snippet s WHERE LOWER(s.author.team) = LOWER(:team) GROUP BY s.author.id")
    List<Object[]> countGroupedByAuthorForTeam(@Param("team") String team);

    @Query("SELECT s.category.id, COUNT(s) FROM Snippet s WHERE s.category IS NOT NULL GROUP BY s.category.id")
    List<Object[]> countGroupedByCategory();
}
