package com.contabilidad.customer.security;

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
                        // GET acepta roles de usuario + token de servicio (INTERNAL)
                        .requestMatchers(HttpMethod.GET, "/api/clientes/**")
                        .hasAnyRole("ADMIN", "CONTADOR", "USUARIO", "INTERNAL")
                        // POST requiere autenticación (luego @PreAuthorize filtrará por rol)
                        .requestMatchers(HttpMethod.POST, "/api/clientes").authenticated()
                        // Contadores: GET y POST requieren ADMIN
                        .requestMatchers(HttpMethod.GET, "/api/contadores").hasAnyRole("ADMIN", "CONTADOR")
                        .requestMatchers(HttpMethod.POST, "/api/contadores").hasRole("ADMIN")
                        .requestMatchers("/actuator/prometheus", "/actuator/health", "/actuator/metrics").permitAll()
                        .anyRequest().authenticated())
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }
}