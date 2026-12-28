package com.codeconnect.controller;

import com.codeconnect.dto.CollaborationDtos;
import com.codeconnect.security.SecurityUtils;
import com.codeconnect.service.BookmarkService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/bookmarks")
public class BookmarkController {

    private final BookmarkService bookmarkService;

    public BookmarkController(BookmarkService bookmarkService) {
        this.bookmarkService = bookmarkService;
    }

    @GetMapping
    public ResponseEntity<List<CollaborationDtos.BookmarkResponse>> getMyBookmarks() {
        return ResponseEntity.ok(bookmarkService.getMyBookmarks(SecurityUtils.getCurrentUserId()));
    }

    @PostMapping
    public ResponseEntity<CollaborationDtos.BookmarkResponse> createBookmark(
        @Valid @RequestBody CollaborationDtos.BookmarkRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(bookmarkService.createBookmark(request, SecurityUtils.getCurrentUserId()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteBookmark(@PathVariable Long id) {
        bookmarkService.deleteBookmark(id, SecurityUtils.getCurrentUserId());
        return ResponseEntity.noContent().build();
    }
}
