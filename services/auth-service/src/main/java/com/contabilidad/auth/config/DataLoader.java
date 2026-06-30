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
        createIfMissing("admin@empresa.com", Usuario.Rol.ADMIN);
        createIfMissing("contador@empresa.com", Usuario.Rol.CONTADOR);
        createIfMissing("user@empresa.com", Usuario.Rol.USUARIO);
    }

    private void createIfMissing(String email, Usuario.Rol rol) {
        if (userRepository.findByEmail(email).isEmpty()) {
            Usuario user = new Usuario();
            user.setEmail(email);
            user.setPasswordHash(passwordEncoder.encode("admin123"));
            user.setRol(rol);
            user.setEnabled(true);
            userRepository.save(user);
            System.out.println("✅ Usuario " + rol + " creado: " + email);
        }
    }
}
