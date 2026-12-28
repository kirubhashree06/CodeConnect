package com.codeconnect.config;

import com.codeconnect.entity.Category;
import com.codeconnect.entity.User;
import com.codeconnect.enums.CategoryType;
import com.codeconnect.enums.UserRole;
import com.codeconnect.enums.UserStatus;
import com.codeconnect.repository.CategoryRepository;
import com.codeconnect.repository.UserRepository;
import com.codeconnect.util.TextUtils;
import java.time.LocalDate;
import java.util.List;
import java.util.Set;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final PasswordEncoder passwordEncoder;
    private final boolean enabled;
    private final String adminPassword;
    private final String leaderPassword;
    private final String developerPassword;

    public DataSeeder(
        UserRepository userRepository,
        CategoryRepository categoryRepository,
        PasswordEncoder passwordEncoder,
        @Value("${app.seed.enabled:false}") boolean enabled,
        @Value("${app.seed.admin-password:}") String adminPassword,
        @Value("${app.seed.leader-password:}") String leaderPassword,
        @Value("${app.seed.developer-password:}") String developerPassword
    ) {
        this.userRepository = userRepository;
        this.categoryRepository = categoryRepository;
        this.passwordEncoder = passwordEncoder;
        this.enabled = enabled;
        this.adminPassword = adminPassword;
        this.leaderPassword = leaderPassword;
        this.developerPassword = developerPassword;
    }

    @Override
    public void run(String... args) {
        if (!enabled) {
            return;
        }
        seedDemoUser(
            "CC-1002",
            "Kirubhashree S",
            "admin@codeconnect.com",
            adminPassword,
            UserRole.ADMIN,
            "Engineering Enablement",
            "Platform Governance",
            "Principal Systems Administrator",
            "bg-[#111827] text-white",
            Set.of("Security", "IAM", "Terraform", "Linux", "Python", "Compliance"),
            LocalDate.of(2020, 11, 18),
            "Chennai, IN"
        );
        seedDemoUser(
            "CC-1008",
            "Saajid V",
            "leader@codeconnect.com",
            leaderPassword,
            UserRole.TEAM_LEADER,
            "Core Platform",
            "Frontend Architecture",
            "Engineering Team Lead",
            "bg-violet-600 text-white",
            Set.of("System Design", "TypeScript", "Go", "Kubernetes", "CI/CD", "Observability"),
            LocalDate.of(2021, 7, 5),
            "Chennai, IN"
        );
        seedDemoUser(
            "CC-1042",
            "Kavitha S",
            "developer@codeconnect.com",
            developerPassword,
            UserRole.DEVELOPER,
            "Core Platform",
            "Frontend Architecture",
            "Senior Software Engineer",
            "bg-blue-600 text-white",
            Set.of("TypeScript", "React", "Node.js", "GraphQL", "PostgreSQL", "Tailwind CSS"),
            LocalDate.of(2023, 3, 14),
            "Bengaluru, IN"
        );
        seedCategories();
    }

    private void seedDemoUser(
        String employeeId,
        String name,
        String email,
        String rawPassword,
        UserRole role,
        String department,
        String team,
        String designation,
        String avatarTint,
        Set<String> skills,
        LocalDate joinedDate,
        String location
    ) {
        if (userRepository.existsByEmailIgnoreCase(email)) {
            return;
        }
        if (rawPassword == null || rawPassword.isBlank()) {
            log.warn("Skipping seed for {} because password environment variable is not set.", email);
            return;
        }
        User user = new User();
        user.setEmployeeId(employeeId);
        user.setName(name);
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(rawPassword));
        user.setRole(role);
        user.setDepartment(department);
        user.setTeam(team);
        user.setDesignation(designation);
        user.setAvatarTint(avatarTint);
        user.setSkills(skills);
        user.setJoinedDate(joinedDate);
        user.setStatus(UserStatus.ACTIVE);
        user.setLocation(location);
        userRepository.save(user);
        log.info("Seeded {} account ({})", role, email);
    }

    private void seedCategories() {
        List<CategorySeed> defaults = List.of(
            new CategorySeed("Frontend", "React hooks, CSS patterns, accessibility, and browser APIs.", "#8b5cf6"),
            new CategorySeed("Backend", "Service handlers, idempotency, REST/gRPC contracts, and queues.", "#3b82f6"),
            new CategorySeed("Database", "SQL tuning, migrations, indexing strategies, and retention queries.", "#6366f1"),
            new CategorySeed("DevOps", "Dockerfiles, Kubernetes manifests, CI pipelines, and rollout scripts.", "#38bdf8"),
            new CategorySeed("Security", "Input sanitization, rate limiting, secret hygiene, and auth patterns.", "#a855f7"),
            new CategorySeed("Performance", "Caching, concurrency caps, profiling, and bundle optimizations.", "#60a5fa"),
            new CategorySeed("Networking", "Fetch retries, timeouts, backoff strategies, and HTTP headers.", "#818cf8"),
            new CategorySeed("Observability", "Structured logging, trace propagation, and metrics conventions.", "#7c3aed")
        );
        for (CategorySeed seed : defaults) {
            if (!categoryRepository.existsByNameIgnoreCase(seed.name())) {
                Category c = new Category();
                c.setName(seed.name());
                c.setSlug(TextUtils.toSlug(seed.name()));
                c.setDescription(seed.description());
                c.setType(CategoryType.SNIPPET);
                c.setColorHex(seed.colorHex());
                categoryRepository.save(c);
            }
        }
    }

    private record CategorySeed(String name, String description, String colorHex) {}
}
