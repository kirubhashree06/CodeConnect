package com.codeconnect.util;

import com.codeconnect.exception.BadRequestException;
import java.util.Set;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

public final class PaginationUtils {

    public static final int MAX_PAGE_SIZE = 100;

    private PaginationUtils() {}

    public static Pageable buildPageRequest(
        int page,
        int size,
        String sortBy,
        String sortDir,
        Set<String> allowedSortFields
    ) {
        if (page < 0) {
            throw new BadRequestException("Page index must be zero or greater.");
        }
        if (size < 1 || size > MAX_PAGE_SIZE) {
            throw new BadRequestException("Page size must be between 1 and " + MAX_PAGE_SIZE + ".");
        }
        if (sortBy == null || !allowedSortFields.contains(sortBy)) {
            throw new BadRequestException("Invalid sort field '" + sortBy + "'.");
        }
        if (sortDir == null || (!sortDir.equalsIgnoreCase("asc") && !sortDir.equalsIgnoreCase("desc"))) {
            throw new BadRequestException("Sort direction must be 'asc' or 'desc'.");
        }
        Sort sort = sortDir.equalsIgnoreCase("asc") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        return PageRequest.of(page, size, sort);
    }
}
