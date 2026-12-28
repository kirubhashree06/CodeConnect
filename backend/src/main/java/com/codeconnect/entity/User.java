package com.codeconnect.entity;

import com.codeconnect.enums.UserRole;
import com.codeconnect.enums.UserStatus;
import jakarta.persistence.*;
import java.time.Instant;
import java.time.LocalDate;
import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "users")
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "employee_id", nullable = false, unique = true, length = 32)
    private String employeeId;

    @Column(nullable = false, length = 120)
    private String name;

    @Column(nullable = false, unique = true, length = 160)
    private String email;

    @Column(name = "password_hash", nullable = false, length = 255)
    private String passwordHash;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 32)
    private UserRole role = UserRole.DEVELOPER;

    @Column(nullable = false, length = 100)
    private String department;

    @Column(nullable = false, length = 100)
    private String team;

    @Column(nullable = false, length = 120)
    private String designation;

    @Column(name = "avatar_url", length = 500)
    private String avatarUrl;

    @Column(name = "avatar_tint", length = 120)
    private String avatarTint;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "user_skills", joinColumns = @JoinColumn(name = "user_id"))
    @Column(name = "skill", length = 80)
    private Set<String> skills = new HashSet<>();

    @Column(name = "joined_date", nullable = false)
    private LocalDate joinedDate = LocalDate.now();

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private UserStatus status = UserStatus.ACTIVE;

    @Column(columnDefinition = "TEXT")
    private String bio;

    @Column(length = 120)
    private String location;

    @Column(name = "notif_answers", nullable = false)
    private boolean notifAnswers = true;

    @Column(name = "notif_comments", nullable = false)
    private boolean notifComments = true;

    @Column(name = "notif_likes", nullable = false)
    private boolean notifLikes = true;

    @Column(name = "notif_bookmarks", nullable = false)
    private boolean notifBookmarks = false;

    @Column(name = "notif_team_updates", nullable = false)
    private boolean notifTeamUpdates = true;

    @Column(name = "notif_announcements", nullable = false)
    private boolean notifAnnouncements = true;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @PrePersist
    protected void onCreate() {
        Instant now = Instant.now();
        this.createdAt = now;
        this.updatedAt = now;
        if (this.joinedDate == null) {
            this.joinedDate = LocalDate.now();
        }
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = Instant.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getEmployeeId() { return employeeId; }
    public void setEmployeeId(String employeeId) { this.employeeId = employeeId; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPasswordHash() { return passwordHash; }
    public void setPasswordHash(String passwordHash) { this.passwordHash = passwordHash; }

    public UserRole getRole() { return role; }
    public void setRole(UserRole role) { this.role = role; }

    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }

    public String getTeam() { return team; }
    public void setTeam(String team) { this.team = team; }

    public String getDesignation() { return designation; }
    public void setDesignation(String designation) { this.designation = designation; }

    public String getAvatarUrl() { return avatarUrl; }
    public void setAvatarUrl(String avatarUrl) { this.avatarUrl = avatarUrl; }

    public String getAvatarTint() { return avatarTint; }
    public void setAvatarTint(String avatarTint) { this.avatarTint = avatarTint; }

    public Set<String> getSkills() { return skills; }
    public void setSkills(Set<String> skills) { this.skills = skills != null ? skills : new HashSet<>(); }

    public LocalDate getJoinedDate() { return joinedDate; }
    public void setJoinedDate(LocalDate joinedDate) { this.joinedDate = joinedDate; }

    public UserStatus getStatus() { return status; }
    public void setStatus(UserStatus status) { this.status = status; }

    public String getBio() { return bio; }
    public void setBio(String bio) { this.bio = bio; }

    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }

    public boolean isNotifAnswers() { return notifAnswers; }
    public void setNotifAnswers(boolean notifAnswers) { this.notifAnswers = notifAnswers; }

    public boolean isNotifComments() { return notifComments; }
    public void setNotifComments(boolean notifComments) { this.notifComments = notifComments; }

    public boolean isNotifLikes() { return notifLikes; }
    public void setNotifLikes(boolean notifLikes) { this.notifLikes = notifLikes; }

    public boolean isNotifBookmarks() { return notifBookmarks; }
    public void setNotifBookmarks(boolean notifBookmarks) { this.notifBookmarks = notifBookmarks; }

    public boolean isNotifTeamUpdates() { return notifTeamUpdates; }
    public void setNotifTeamUpdates(boolean notifTeamUpdates) { this.notifTeamUpdates = notifTeamUpdates; }

    public boolean isNotifAnnouncements() { return notifAnnouncements; }
    public void setNotifAnnouncements(boolean notifAnnouncements) { this.notifAnnouncements = notifAnnouncements; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }

    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
