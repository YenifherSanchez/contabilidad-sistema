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
                        // Permitir actuator sin autenticación
                        .requestMatchers("/actuator/**").permitAll()
                        // GET públicos para consultas internas
                        .requestMatchers(HttpMethod.GET, "/api/proofs/pendientes").hasAnyRole("ADMIN", "CONTADOR", "INTERNAL")
                        .requestMatchers(HttpMethod.GET, "/api/proofs/cliente/{clienteId}").hasAnyRole("ADMIN", "CONTADOR", "USUARIO", "INTERNAL")
                        // POST requiere autenticación de USUARIO (cliente)
                        .requestMatchers(HttpMethod.POST, "/api/proofs").hasAnyRole("USUARIO", "INTERNAL")                        // PUT requiere ADMIN o CONTADOR
                        .requestMatchers(HttpMethod.PUT, "/api/proofs/{id}/aprobar").hasAnyRole("ADMIN", "CONTADOR")
                        .requestMatchers(HttpMethod.PUT, "/api/proofs/{id}/rechazar").hasAnyRole("ADMIN", "CONTADOR")
                        .anyRequest().authenticated()
                )
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }
}