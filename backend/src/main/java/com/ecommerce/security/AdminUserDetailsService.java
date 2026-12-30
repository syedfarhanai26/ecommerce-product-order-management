package com.ecommerce.security;

import com.ecommerce.config.SecurityProperties;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;

/**
 * Provisions the single environment-configured administrator principal with BCrypt password hashing.
 */
@Service
public class AdminUserDetailsService implements UserDetailsService {

    private final String adminUsername;
    private final String encodedAdminPassword;

    public AdminUserDetailsService(SecurityProperties securityProperties,
                                   PasswordEncoder passwordEncoder) {
        String configuredUsername = securityProperties.getAdmin().getUsername();
        String configuredPassword = securityProperties.getAdmin().getPassword();

        if (configuredUsername == null || configuredUsername.isBlank()) {
            throw new IllegalStateException("ADMIN_USERNAME (app.security.admin.username) must be configured.");
        }
        if (configuredPassword == null || configuredPassword.isBlank()) {
            throw new IllegalStateException("ADMIN_PASSWORD (app.security.admin.password) must be configured.");
        }

        this.adminUsername = configuredUsername.trim();
        this.encodedAdminPassword = isBcryptHash(configuredPassword)
                ? configuredPassword
                : passwordEncoder.encode(configuredPassword);
    }

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        if (username == null || !adminUsername.equals(username.trim())) {
            throw new UsernameNotFoundException("Invalid administrator username.");
        }

        return new User(
                adminUsername,
                encodedAdminPassword,
                List.of(new SimpleGrantedAuthority("ROLE_ADMIN"))
        );
    }

    private boolean isBcryptHash(String value) {
        return value.startsWith("$2a$") || value.startsWith("$2b$") || value.startsWith("$2y$");
    }
}
