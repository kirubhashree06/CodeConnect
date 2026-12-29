package com.codeconnect.service;

import com.codeconnect.dto.CollaborationDtos;
import com.codeconnect.entity.Bookmark;
import com.codeconnect.entity.User;
import com.codeconnect.enums.ContentType;
import com.codeconnect.exception.BadRequestException;
import com.codeconnect.exception.ConflictException;
import com.codeconnect.exception.ForbiddenException;
import com.codeconnect.exception.ResourceNotFoundException;
import com.codeconnect.repository.*;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class BookmarkService {

    private final BookmarkRepository bookmarkRepository;
    private final UserRepository userRepository;
    private final SnippetRepository snippetRepository;
    private final QuestionRepository questionRepository;
    private final KnowledgeArticleRepository articleRepository;
    private final DiscussionRepository discussionRepository;

    public BookmarkService(
        BookmarkRepository bookmarkRepository,
        UserRepository userRepository,
        SnippetRepository snippetRepository,
        QuestionRepository questionRepository,
        KnowledgeArticleRepository articleRepository,
        DiscussionRepository discussionRepository
    ) {
        this.bookmarkRepository = bookmarkRepository;
        this.userRepository = userRepository;
        this.snippetRepository = snippetRepository;
        this.questionRepository = questionRepository;
        this.articleRepository = articleRepository;
        this.discussionRepository = discussionRepository;
    }

    @Transactional(readOnly = true)
    public List<CollaborationDtos.BookmarkResponse> getMyBookmarks(Long userId) {
        return bookmarkRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
            .map(b -> new CollaborationDtos.BookmarkResponse(
                b.getId(), b.getUser().getId(), b.getTargetType(), b.getTargetId(), b.getCreatedAt()
            ))
            .toList();
    }

    @Transactional
    public CollaborationDtos.BookmarkResponse createBookmark(CollaborationDtos.BookmarkRequest request, Long userId) {
        ContentType type = request.targetType();
        if (type != ContentType.SNIPPET
            && type != ContentType.QUESTION
            && type != ContentType.ARTICLE
            && type != ContentType.DISCUSSION) {
            throw new BadRequestException("Bookmarks support SNIPPET, QUESTION, ARTICLE, or DISCUSSION only.");
        }
        verifyTargetExists(type, request.targetId());
        if (bookmarkRepository.findByUserIdAndTargetTypeAndTargetId(userId, type, request.targetId()).isPresent()) {
            throw new ConflictException("Item is already bookmarked.");
        }
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userId));
        Bookmark b = new Bookmark();
        b.setUser(user);
        b.setTargetType(type);
        b.setTargetId(request.targetId());
        Bookmark saved = bookmarkRepository.save(b);
        return new CollaborationDtos.BookmarkResponse(
            saved.getId(), saved.getUser().getId(), saved.getTargetType(), saved.getTargetId(), saved.getCreatedAt()
        );
    }

    @Transactional
    public void deleteBookmark(Long id, Long userId) {
        Bookmark b = bookmarkRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Bookmark not found: " + id));
        if (!b.getUser().getId().equals(userId)) {
            throw new ForbiddenException("You can only remove your own bookmarks.");
        }
        bookmarkRepository.delete(b);
    }

    private void verifyTargetExists(ContentType type, Long id) {
        boolean exists = switch (type) {
            case SNIPPET -> snippetRepository.existsById(id);
            case QUESTION -> questionRepository.existsById(id);
            case ARTICLE -> articleRepository.existsById(id);
            case DISCUSSION -> discussionRepository.existsById(id);
            default -> false;
        };
        if (!exists) {
            throw new ResourceNotFoundException(type + " not found: " + id);
        }
    }
}
