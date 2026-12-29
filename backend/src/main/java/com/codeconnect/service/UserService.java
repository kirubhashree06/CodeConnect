package com.codeconnect.service;

import com.codeconnect.dto.AuthDtos;
import com.codeconnect.entity.User;
import com.codeconnect.enums.UserStatus;
import com.codeconnect.exception.BadRequestException;
import com.codeconnect.exception.ConflictException;
import com.codeconnect.exception.ResourceNotFoundException;
import com.codeconnect.mapper.DtoMapper;
import com.codeconnect.repository.UserRepository;
import java.time.LocalDate;
import java.util.List;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final ActivityLogService activityLogService;

    public UserService(
        UserRepository userRepository,
        PasswordEncoder passwordEncoder,
        ActivityLogService activityLogService
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.activityLogService = activityLogService;
    }

    @Transactional(readOnly = true)
    public List<AuthDtos.UserResponse> getAllUsers() {
        return userRepository.findAll().stream()
            .map(DtoMapper::toUserResponse)
            .toList();
    }

    @Transactional(readOnly = true)
    public AuthDtos.UserResponse getUserById(Long id) {
        return DtoMapper.toUserResponse(findEntityById(id));
    }

    @Transactional(readOnly = true)
    public User findEntityById(Long id) {
        return userRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("User not found: " + id));
    }

    @Transactional
    public AuthDtos.UserResponse createUser(AuthDtos.CreateUserRequest request, Long actorId) {
        String email = request.email().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new ConflictException("A user with email '" + email + "' already exists.");
        }
        if (userRepository.existsByEmployeeIdIgnoreCase(request.employeeId().trim())) {
            throw new ConflictException("A user with employee ID '" + request.employeeId() + "' already exists.");
        }
        User user = new User();
        user.setEmployeeId(request.employeeId().trim());
        user.setName(request.name().trim());
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setRole(request.role());
        user.setDepartment(request.department().trim());
        user.setTeam(request.team().trim());
        user.setDesignation(request.designation().trim());
        user.setAvatarUrl(request.avatarUrl());
        user.setAvatarTint(request.avatarTint() != null ? request.avatarTint() : "bg-blue-600 text-white");
        if (request.skills() != null) {
            user.setSkills(request.skills());
        }
        user.setJoinedDate(LocalDate.now());
        user.setStatus(UserStatus.ACTIVE);
        user.setBio(request.bio());
        user.setLocation(request.location());

        User saved = userRepository.save(user);
        User actor = findEntityById(actorId);
        activityLogService.record(actor, "USER_CREATED", "USER", saved.getId(), "Created user " + saved.getEmail());
        return DtoMapper.toUserResponse(saved);
    }

    @Transactional
    public AuthDtos.UserResponse updateUser(Long id, AuthDtos.UpdateUserRequest request, Long actorId) {
        User user = findEntityById(id);
        if (request.name() != null && !request.name().isBlank()) user.setName(request.name().trim());
        if (request.role() != null) user.setRole(request.role());
        if (request.department() != null && !request.department().isBlank()) user.setDepartment(request.department().trim());
        if (request.team() != null && !request.team().isBlank()) user.setTeam(request.team().trim());
        if (request.designation() != null && !request.designation().isBlank()) user.setDesignation(request.designation().trim());
        if (request.avatarUrl() != null) user.setAvatarUrl(request.avatarUrl());
        if (request.avatarTint() != null) user.setAvatarTint(request.avatarTint());
        if (request.skills() != null) user.setSkills(request.skills());
        if (request.bio() != null) user.setBio(request.bio());
        if (request.location() != null) user.setLocation(request.location());

        User saved = userRepository.save(user);
        User actor = findEntityById(actorId);
        activityLogService.record(actor, "USER_UPDATED", "USER", saved.getId(), "Updated user " + saved.getEmail());
        return DtoMapper.toUserResponse(saved);
    }

    @Transactional
    public AuthDtos.UserResponse updateUserStatus(Long id, UserStatus status, Long actorId) {
        User user = findEntityById(id);
        user.setStatus(status);
        User saved = userRepository.save(user);
        User actor = findEntityById(actorId);
        activityLogService.record(actor, "USER_STATUS_CHANGED", "USER", saved.getId(), "Set status to " + status);
        return DtoMapper.toUserResponse(saved);
    }

    @Transactional
    public void deleteUser(Long id, Long actorId) {
        User user = findEntityById(id);
        User actor = findEntityById(actorId);
        activityLogService.record(actor, "USER_DEACTIVATED", "USER", user.getId(), "Soft-deactivated user " + user.getEmail());
        user.setStatus(UserStatus.INACTIVE);
        userRepository.save(user);
    }

    @Transactional
    public AuthDtos.UserResponse updateProfile(Long userId, AuthDtos.ProfileUpdateRequest request) {
        User user = findEntityById(userId);
        if (request.name() != null && !request.name().isBlank()) user.setName(request.name().trim());
        if (request.department() != null && !request.department().isBlank()) user.setDepartment(request.department().trim());
        if (request.team() != null && !request.team().isBlank()) user.setTeam(request.team().trim());
        if (request.designation() != null && !request.designation().isBlank()) user.setDesignation(request.designation().trim());
        if (request.avatarUrl() != null) user.setAvatarUrl(request.avatarUrl());
        if (request.skills() != null) user.setSkills(request.skills());
        if (request.bio() != null) user.setBio(request.bio());
        if (request.location() != null) user.setLocation(request.location());
        return DtoMapper.toUserResponse(userRepository.save(user));
    }

    @Transactional
    public AuthDtos.UserResponse updateNotificationPreferences(Long userId, AuthDtos.NotificationPrefsDto prefs) {
        User user = findEntityById(userId);
        user.setNotifAnswers(prefs.answers());
        user.setNotifComments(prefs.comments());
        user.setNotifLikes(prefs.likes());
        user.setNotifBookmarks(prefs.bookmarks());
        user.setNotifTeamUpdates(prefs.teamUpdates());
        user.setNotifAnnouncements(prefs.announcements());
        return DtoMapper.toUserResponse(userRepository.save(user));
    }

    @Transactional
    public void changePassword(Long userId, AuthDtos.ChangePasswordRequest request) {
        User user = findEntityById(userId);
        if (!passwordEncoder.matches(request.currentPassword(), user.getPasswordHash())) {
            throw new BadRequestException("Current password is incorrect.");
        }
        if (passwordEncoder.matches(request.newPassword(), user.getPasswordHash())) {
            throw new BadRequestException("New password must differ from the current password.");
        }
        user.setPasswordHash(passwordEncoder.encode(request.newPassword()));
        userRepository.save(user);
        activityLogService.record(user, "PASSWORD_CHANGED", "USER", user.getId(), "User changed password");
    }
}
