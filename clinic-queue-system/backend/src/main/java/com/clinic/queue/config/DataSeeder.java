package com.clinic.queue.config;

import com.clinic.queue.entity.Role;
import com.clinic.queue.entity.User;
import com.clinic.queue.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/**
 * Seeds default demo accounts on first startup:
 * - 1 Front Desk account (additional desk accounts can be added seamlessly)
 * - 2 Doctor accounts
 */
@Component
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        seedUserIfMissing("desk1", "Desk@123", "Front Desk 1", Role.FRONT_DESK, null, "Reception");
        seedUserIfMissing("dr.ananya", "Doctor@123", "Dr. Ananya Rao", Role.DOCTOR, "General Medicine", "Room 1");
        seedUserIfMissing("dr.karthik", "Doctor@123", "Dr. Karthik Menon", Role.DOCTOR, "Internal Medicine", "Room 2");
    }

    private void seedUserIfMissing(
        String username,
        String rawPassword,
        String fullName,
        Role role,
        String specialty,
        String roomNumber
    ) {
        if (!userRepository.existsByUsername(username)) {
            User user = new User(
                username,
                passwordEncoder.encode(rawPassword),
                fullName,
                role,
                specialty,
                roomNumber
            );
            userRepository.save(user);
            log.info("Seeded default {} account: {}", role, username);
        }
    }
}
