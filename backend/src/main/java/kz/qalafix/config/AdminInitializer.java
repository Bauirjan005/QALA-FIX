package kz.qalafix.config;

import java.util.Optional;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import kz.qalafix.entity.Role;
import kz.qalafix.entity.User;
import kz.qalafix.repository.UserRepository;

@Component
public class AdminInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(AdminInitializer.class);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final String adminEmail;
    private final String adminPassword;

    public AdminInitializer(UserRepository userRepository,
                            PasswordEncoder passwordEncoder,
                            @Value("${app.admin.email:}") String adminEmail,
                            @Value("${app.admin.password:}") String adminPassword) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.adminEmail = adminEmail;
        this.adminPassword = adminPassword;
    }

    @Override
    public void run(String... args) {
        if (adminEmail.isBlank() || adminPassword.isBlank()) {
            log.info("Данные администратора не заданы, администратор не создаётся");
            return;
        }
        if (adminPassword.length() < 12) {
            log.warn("Пароль администратора короче 12 символов, администратор не создан");
            return;
        }

        String email = adminEmail.trim().toLowerCase();
        Optional<User> existing = userRepository.findByEmail(email);

        if (existing.isPresent()) {
            if (existing.get().getRole() != Role.ADMIN) {
                log.warn("Пользователь {} уже существует, но не администратор. Роль автоматически не меняется", email);
            }
            return;
        }

        User admin = new User();
        admin.setEmail(email);
        admin.setPasswordHash(passwordEncoder.encode(adminPassword));
        admin.setFullName("Administrator");
        admin.setRole(Role.ADMIN);
        userRepository.save(admin);

        log.info("Создан администратор: {}", email);
    }
}