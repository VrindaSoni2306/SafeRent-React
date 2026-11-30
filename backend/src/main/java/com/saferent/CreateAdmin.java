
package com.saferent;

import com.saferent.entity.User;
import com.saferent.repository.UserRepository;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class CreateAdmin {

    @Bean
    public CommandLineRunner createAdminRunner(
            UserRepository repository,
            PasswordEncoder encoder) {

        return args -> {

            if (repository.existsByEmail("admin@gmail.com")) {
                System.out.println("Admin already exists!");
                return;
            }

            User admin = new User();

            admin.setName("SafeRent Admin");
            admin.setEmail("admin@gmail.com");
            admin.setPhone("9999999999");
            admin.setPassword(encoder.encode("Admin@123"));
            admin.setRole(User.Role.ADMIN);
            admin.setAccountStatus(User.AccountStatus.ACTIVE);

            repository.save(admin);

            System.out.println("Admin created successfully!");
        };
    }
}
