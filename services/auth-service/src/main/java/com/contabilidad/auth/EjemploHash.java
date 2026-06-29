package com.contabilidad.auth;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

public class EjemploHash {
    public static void main(String[] args) {
        String hash = new BCryptPasswordEncoder().encode("admin123");
        System.out.println("Hash generado: " + hash);
    }
}