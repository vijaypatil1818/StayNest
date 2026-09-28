package com.staynest.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.staynest.dto.ErrorResponse;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthFilter;
    private final UserDetailsService userDetailsService;
    private final ObjectMapper objectMapper;

    public SecurityConfig(JwtAuthenticationFilter jwtAuthFilter,
                          UserDetailsService userDetailsService,
                          ObjectMapper objectMapper) {
        this.jwtAuthFilter = jwtAuthFilter;
        this.userDetailsService = userDetailsService;
        this.objectMapper = objectMapper;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .csrf(AbstractHttpConfigurer::disable)
            .cors(cors -> {}) // Handled by CorsConfig filter
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .exceptionHandling(exceptions -> exceptions
                .authenticationEntryPoint(authenticationEntryPoint())
            )
            .authorizeHttpRequests(auth -> auth
                // PUBLIC ENDPOINTS:
                .requestMatchers("/api/v1/health").permitAll()
                .requestMatchers("/api/v1/auth/register", "/api/v1/auth/login").permitAll()
                .requestMatchers("/error").permitAll()
                // Read-only access for PG and Room discovery
                .requestMatchers(org.springframework.http.HttpMethod.GET, "/api/v1/pgs/**").permitAll()
                .requestMatchers(org.springframework.http.HttpMethod.GET, "/api/v1/rooms/**").permitAll()
                // PROTECTED AUTH ENDPOINTS:
                .requestMatchers("/api/v1/auth/me", "/api/v1/auth/test").authenticated()
                // PG and Room modifications restricted to ADMIN and OWNER
                .requestMatchers(org.springframework.http.HttpMethod.POST, "/api/v1/pgs/**").hasAnyRole("ADMIN", "OWNER")
                .requestMatchers(org.springframework.http.HttpMethod.PUT, "/api/v1/pgs/**").hasAnyRole("ADMIN", "OWNER")
                .requestMatchers(org.springframework.http.HttpMethod.DELETE, "/api/v1/pgs/**").hasAnyRole("ADMIN", "OWNER")
                .requestMatchers(org.springframework.http.HttpMethod.POST, "/api/v1/rooms/**").hasAnyRole("ADMIN", "OWNER")
                .requestMatchers(org.springframework.http.HttpMethod.PUT, "/api/v1/rooms/**").hasAnyRole("ADMIN", "OWNER")
                .requestMatchers(org.springframework.http.HttpMethod.DELETE, "/api/v1/rooms/**").hasAnyRole("ADMIN", "OWNER")
                // Everything else remains protected / default-denied
                .anyRequest().authenticated()
            )
            .authenticationProvider(authenticationProvider())
            .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public AuthenticationEntryPoint authenticationEntryPoint() {
        return (request, response, authException) -> {
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            response.setContentType(MediaType.APPLICATION_JSON_VALUE);
            ErrorResponse error = new ErrorResponse(
                    HttpServletResponse.SC_UNAUTHORIZED,
                    "Full authentication is required to access this resource: " + authException.getMessage(),
                    request.getRequestURI()
            );
            objectMapper.writeValue(response.getOutputStream(), error);
        };
    }

    @Bean
    public AuthenticationProvider authenticationProvider() {
        DaoAuthenticationProvider authProvider = new DaoAuthenticationProvider();
        authProvider.setUserDetailsService(userDetailsService);
        authProvider.setPasswordEncoder(passwordEncoder());
        return authProvider;
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}
