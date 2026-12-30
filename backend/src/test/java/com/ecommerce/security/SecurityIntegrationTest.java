package com.ecommerce.security;

import com.ecommerce.config.SecurityProperties;
import com.ecommerce.dto.CategoryRequest;
import com.ecommerce.dto.LoginRequest;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtClaimNames;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.security.oauth2.jwt.NimbusJwtEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class SecurityIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private SecurityProperties securityProperties;

    @Autowired
    private AdminUserDetailsService adminUserDetailsService;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtEncoder jwtEncoder;

    @Autowired
    private JwtDecoder jwtDecoder;

    @Test
    void adminPasswordIsStoredHashedWithBcrypt() {
        UserDetails admin = adminUserDetailsService.loadUserByUsername("test-admin");
        String rawPassword = securityProperties.getAdmin().getPassword();

        assertThat(admin.getUsername()).isEqualTo("test-admin");
        assertThat(admin.getPassword()).startsWith("$2");
        assertThat(admin.getPassword()).isNotEqualTo(rawPassword);
        assertThat(passwordEncoder.matches(rawPassword, admin.getPassword())).isTrue();
        assertThat(admin.getAuthorities()).extracting(Object::toString).containsExactly("ROLE_ADMIN");
    }

    @Test
    void loginEndpointIsPublicAndIssuesValidSignedAdminJwt() throws Exception {
        MvcResult result = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                new LoginRequest(" test-admin ", "test-admin-secret-2026"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.accessToken").isString())
                .andExpect(jsonPath("$.tokenType").value("Bearer"))
                .andExpect(jsonPath("$.expiresIn").value(3600))
                .andExpect(jsonPath("$.user.username").value("test-admin"))
                .andExpect(jsonPath("$.user.role").value("ADMIN"))
                .andReturn();

        JsonNode json = objectMapper.readTree(result.getResponse().getContentAsString());
        String token = json.get("accessToken").asString();
        Jwt decoded = jwtDecoder.decode(token);

        assertThat(decoded.getSubject()).isEqualTo("test-admin");
        assertThat(decoded.getClaimAsString(JwtClaimNames.ISS)).isEqualTo(securityProperties.getJwt().getIssuer());
        assertThat(decoded.getAudience()).containsExactly(securityProperties.getJwt().getAudience());
        assertThat(decoded.getClaimAsString("role")).isEqualTo("ADMIN");
        assertThat(decoded.getClaimAsStringList("roles")).containsExactly("ADMIN");
        assertThat(decoded.getExpiresAt()).isAfter(decoded.getIssuedAt());
    }

    @Test
    void invalidUsernameReturns401WithApiErrorFormat() throws Exception {
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                new LoginRequest("wrong-user", "test-admin-secret-2026"))))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401))
                .andExpect(jsonPath("$.error").value("Unauthorized"))
                .andExpect(jsonPath("$.message").value("Invalid username or password"));
    }

    @Test
    void invalidPasswordReturns401WithApiErrorFormat() throws Exception {
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                new LoginRequest("test-admin", "wrong-password"))))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401))
                .andExpect(jsonPath("$.error").value("Unauthorized"))
                .andExpect(jsonPath("$.message").value("Invalid username or password"));
    }

    @Test
    void missingLoginFieldsReturn400WithFieldErrors() throws Exception {
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new LoginRequest("", ""))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.fieldErrors.username").exists())
                .andExpect(jsonPath("$.fieldErrors.password").exists());
    }

    @Test
    void publicRegistrationEndpointIsNotAvailable() throws Exception {
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"attacker\",\"password\":\"secret\"}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void healthEndpointIsPublicWithoutAuthentication() throws Exception {
        mockMvc.perform(get("/api/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("UP"));
    }

    @Test
    void unauthenticatedRequestsToAllProtectedApisReturn401() throws Exception {
        for (String path : List.of(
                "/api/dashboard",
                "/api/categories",
                "/api/products",
                "/api/customers",
                "/api/orders"
        )) {
            mockMvc.perform(get(path))
                    .andExpect(status().isUnauthorized())
                    .andExpect(jsonPath("$.status").value(401))
                    .andExpect(jsonPath("$.error").value("Unauthorized"));
        }

        mockMvc.perform(post("/api/categories")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new CategoryRequest("Unauth", "desc", true))))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(put("/api/products/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(patch("/api/orders/1/status")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(delete("/api/customers/1"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void validAdminJwtGrantsAccessAcrossAllProtectedApis() throws Exception {
        String token = loginAndExtractToken();

        for (String path : List.of(
                "/api/dashboard",
                "/api/categories",
                "/api/products",
                "/api/customers",
                "/api/orders"
        )) {
            mockMvc.perform(get(path).header("Authorization", "Bearer " + token))
                    .andExpect(status().isOk());
        }
    }

    @Test
    void malformedOrTamperedSignatureJwtIsRejectedWith401() throws Exception {
        mockMvc.perform(get("/api/dashboard")
                        .header("Authorization", "Bearer not-a-valid-jwt"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401));

        String validToken = loginAndExtractToken();
        String tamperedToken = validToken.substring(0, validToken.length() - 4) + "AAAA";
        mockMvc.perform(get("/api/products")
                        .header("Authorization", "Bearer " + tamperedToken))
                .andExpect(status().isUnauthorized());

        SecretKey wrongKey = new SecretKeySpec(
                "completely-different-signing-key-at-least-32-bytes".getBytes(StandardCharsets.UTF_8),
                "HmacSHA256"
        );
        JwtEncoder wrongEncoder = NimbusJwtEncoder.withSecretKey(wrongKey)
                .algorithm(MacAlgorithm.HS256)
                .build();
        String wrongKeyToken = encodeToken(
                wrongEncoder,
                securityProperties.getJwt().getIssuer(),
                securityProperties.getJwt().getAudience(),
                Instant.now().plusSeconds(600),
                List.of("ADMIN")
        );

        mockMvc.perform(get("/api/orders")
                        .header("Authorization", "Bearer " + wrongKeyToken))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void expiredAndWrongIssuerOrAudienceJwtIsRejectedWith401() throws Exception {
        String expiredToken = encodeToken(
                jwtEncoder,
                securityProperties.getJwt().getIssuer(),
                securityProperties.getJwt().getAudience(),
                Instant.now().minusSeconds(120),
                List.of("ADMIN")
        );

        mockMvc.perform(get("/api/dashboard")
                        .header("Authorization", "Bearer " + expiredToken))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401));

        String wrongIssuerToken = encodeToken(
                jwtEncoder,
                "untrusted-issuer",
                securityProperties.getJwt().getAudience(),
                Instant.now().plusSeconds(600),
                List.of("ADMIN")
        );
        mockMvc.perform(get("/api/categories")
                        .header("Authorization", "Bearer " + wrongIssuerToken))
                .andExpect(status().isUnauthorized());

        String wrongAudienceToken = encodeToken(
                jwtEncoder,
                securityProperties.getJwt().getIssuer(),
                "wrong-audience",
                Instant.now().plusSeconds(600),
                List.of("ADMIN")
        );
        mockMvc.perform(get("/api/customers")
                        .header("Authorization", "Bearer " + wrongAudienceToken))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void authenticatedNonAdminRoleIsRejectedWith403AcrossProtectedApis() throws Exception {
        String viewerToken = encodeToken(
                jwtEncoder,
                securityProperties.getJwt().getIssuer(),
                securityProperties.getJwt().getAudience(),
                Instant.now().plusSeconds(600),
                List.of("VIEWER")
        );

        for (String path : List.of(
                "/api/dashboard",
                "/api/categories",
                "/api/products",
                "/api/customers",
                "/api/orders"
        )) {
            mockMvc.perform(get(path).header("Authorization", "Bearer " + viewerToken))
                    .andExpect(status().isForbidden())
                    .andExpect(jsonPath("$.status").value(403))
                    .andExpect(jsonPath("$.error").value("Forbidden"));
        }
    }

    @Test
    void corsPreflightIsPermittedForAllowedOrigin() throws Exception {
        mockMvc.perform(options("/api/auth/login")
                        .header("Origin", "http://localhost:4200")
                        .header("Access-Control-Request-Method", "POST")
                        .header("Access-Control-Request-Headers", "Content-Type"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", "http://localhost:4200"));

        mockMvc.perform(options("/api/products")
                        .header("Origin", "http://localhost:4200")
                        .header("Access-Control-Request-Method", "GET")
                        .header("Access-Control-Request-Headers", "Authorization"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", "http://localhost:4200"));
    }

    @Test
    void statelessModeDoesNotExposeFakeLogoutEndpoint() throws Exception {
        String token = loginAndExtractToken();
        mockMvc.perform(post("/api/auth/logout")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isNotFound());
    }

    private String loginAndExtractToken() throws Exception {
        MvcResult result = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                new LoginRequest("test-admin", "test-admin-secret-2026"))))
                .andExpect(status().isOk())
                .andReturn();
        return objectMapper.readTree(result.getResponse().getContentAsString())
                .get("accessToken")
                .asString();
    }

    private String encodeToken(JwtEncoder encoder,
                               String issuer,
                               String audience,
                               Instant expiresAt,
                               List<String> roles) {
        Instant issuedAt = expiresAt.minusSeconds(3600);
        JwtClaimsSet claims = JwtClaimsSet.builder()
                .issuer(issuer)
                .audience(List.of(audience))
                .subject("test-user")
                .issuedAt(issuedAt)
                .expiresAt(expiresAt)
                .id(UUID.randomUUID().toString())
                .claim("roles", roles)
                .build();
        return encoder.encode(JwtEncoderParameters.from(JwsHeader.with(MacAlgorithm.HS256).build(), claims))
                .getTokenValue();
    }
}
