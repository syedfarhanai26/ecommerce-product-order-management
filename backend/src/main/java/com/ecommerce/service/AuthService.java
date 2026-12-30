package com.ecommerce.service;

import com.ecommerce.config.SecurityProperties;
import com.ecommerce.dto.AuthUserResponse;
import com.ecommerce.dto.LoginRequest;
import com.ecommerce.dto.LoginResponse;
import com.ecommerce.exception.InvalidCredentialsException;
import com.ecommerce.security.JwtTokenService;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final JwtTokenService jwtTokenService;
    private final SecurityProperties securityProperties;

    public AuthService(AuthenticationManager authenticationManager,
                       JwtTokenService jwtTokenService,
                       SecurityProperties securityProperties) {
        this.authenticationManager = authenticationManager;
        this.jwtTokenService = jwtTokenService;
        this.securityProperties = securityProperties;
    }

    public LoginResponse login(LoginRequest request) {
        String normalizedUsername = request.username().trim();
        Authentication authentication;
        try {
            authentication = authenticationManager.authenticate(
                    UsernamePasswordAuthenticationToken.unauthenticated(normalizedUsername, request.password())
            );
        } catch (AuthenticationException ex) {
            throw new InvalidCredentialsException("Invalid username or password");
        }

        boolean hasAdminAuthority = authentication.getAuthorities().stream()
                .anyMatch(authority -> "ROLE_ADMIN".equals(authority.getAuthority()));
        if (!hasAdminAuthority) {
            throw new AccessDeniedException("Administrator role (ADMIN) is required.");
        }

        String accessToken = jwtTokenService.generateAdminToken(authentication.getName());
        return new LoginResponse(
                accessToken,
                "Bearer",
                securityProperties.getJwt().getExpirationSeconds(),
                new AuthUserResponse(authentication.getName(), "ADMIN")
        );
    }
}
