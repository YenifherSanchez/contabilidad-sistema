package com.contabilidad.paymentproof.config;

import com.contabilidad.paymentproof.security.JwtAuthenticationFilter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableMethodSecurity
public class SecurityConfig {

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http, JwtAuthenticationFilter jwtFilter) throws Exception {
        http
                .csrf(csrf -> csrf.disable())
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/actuator/**").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/proofs/**")
                        .hasAnyRole("ADMIN", "CONTADOR", "USUARIO", "INTERNAL")
                        .requestMatchers(HttpMethod.POST, "/api/proofs")
                        .hasAnyRole("USUARIO", "INTERNAL")
                        .requestMatchers(HttpMethod.PUT, "/api/proofs/*/aprobar")
                        .hasAnyRole("ADMIN", "CONTADOR")
                        .requestMatchers(HttpMethod.PUT, "/api/proofs/*/rechazar")
                        .hasAnyRole("ADMIN", "CONTADOR")
                        .anyRequest().authenticated()
                )
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }
}