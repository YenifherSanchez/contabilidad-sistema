package com.contabilidad.notification.security;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import jakarta.annotation.PostConstruct;
import java.util.Date;

@Component
public class ServiceTokenProvider {

    @Value("${jwt.secret}")
    private String secret;

    private String serviceToken;

    @PostConstruct
    public void init() {
        this.serviceToken = Jwts.builder()
                .setSubject("service-account")
                .claim("rol", "INTERNAL")
                .setIssuedAt(new Date())
                .setExpiration(new Date(System.currentTimeMillis() + 86400000))
                .signWith(SignatureAlgorithm.HS256, secret.getBytes())
                .compact();
        System.out.println("Service token: " + serviceToken);   // <-- agregá esto

    }

    public String getToken() {
        return serviceToken;
    }
}