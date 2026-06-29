package com.contabilidad.auth.service;

import com.contabilidad.auth.entity.Usuario;
import java.util.Optional;

public interface UserService {
    Optional<Usuario> findByEmail(String email);
    boolean existsByEmail(String email);
    void registerUser(String email, String password, Usuario.Rol rol);
}