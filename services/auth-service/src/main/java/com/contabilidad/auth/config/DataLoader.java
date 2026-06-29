package com.contabilidad.auth.config;

import com.contabilidad.auth.entity.Usuario;
import com.contabilidad.auth.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataLoader implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public DataLoader(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        if (userRepository.findByEmail("admin@empresa.com").isEmpty()) {
            Usuario admin = new Usuario();
            admin.setEmail("admin@empresa.com");
            admin.setPasswordHash(passwordEncoder.encode("admin123"));
            admin.setRol(Usuario.Rol.ADMIN);
            admin.setEnabled(true);
            userRepository.save(admin);
            System.out.println("✅ Usuario ADMIN creado por defecto");
        }
    }
}