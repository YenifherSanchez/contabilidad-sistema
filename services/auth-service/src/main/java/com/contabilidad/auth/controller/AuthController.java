package com.contabilidad.auth.controller;

import com.contabilidad.auth.dto.LoginRequest;
import com.contabilidad.auth.dto.LoginResponse;
import com.contabilidad.auth.dto.RegisterRequest;
import com.contabilidad.auth.entity.Usuario;
import com.contabilidad.auth.security.JwtUtil;
import com.contabilidad.auth.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.Map;

@RestController
@RequestMapping("/auth")
public class AuthController {

    @Autowired
    private UserService userService;

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {
        Usuario user = userService.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));
        if (Boolean.FALSE.equals(user.getEnabled())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Cuenta deshabilitada"));
        }
        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Usuario o contraseña incorrectos"));
        }
        String token = jwtUtil.generateToken(user.getId(), user.getEmail(), user.getRol().name());
        return ResponseEntity.ok(new LoginResponse(token));
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody RegisterRequest request, Principal principal) {
        if (principal == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Debe iniciar sesión para registrar un usuario");
        }

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String currentRol = null;
        if (auth instanceof UsernamePasswordAuthenticationToken) {
            currentRol = auth.getAuthorities().stream()
                    .map(granted -> granted.getAuthority().replace("ROLE_", ""))
                    .findFirst().orElse(null);
        }

        if (currentRol == null) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("No se pudo determinar el rol");
        }

        Usuario.Rol nuevoRol;
        try {
            nuevoRol = Usuario.Rol.valueOf(request.getRol().toUpperCase());
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body("Rol inválido. Use ADMIN, CONTADOR o USUARIO");
        }

        if ("ADMIN".equals(currentRol)) {
            // puede crear cualquier rol
        } else if ("CONTADOR".equals(currentRol)) {
            if (nuevoRol != Usuario.Rol.USUARIO) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Solo puedes crear usuarios con rol USUARIO");
            }
        } else {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("No tienes permisos para registrar usuarios");
        }

        if (userService.existsByEmail(request.getEmail())) {
            return ResponseEntity.badRequest().body("El email ya existe");
        }
        Usuario created = userService.registerUser(request.getEmail(), request.getPassword(), nuevoRol);
        return ResponseEntity.ok(new UserInfoResponse(created.getId(), created.getEmail(), created.getRol().name()));
    }

    @PostMapping("/signup")
    public ResponseEntity<?> signup(@RequestBody RegisterRequest request) {
        if (!"USUARIO".equalsIgnoreCase(request.getRol())) {
            return ResponseEntity.badRequest().body("Solo se permite registro de clientes (USUARIO)");
        }
        if (userService.existsByEmail(request.getEmail())) {
            return ResponseEntity.badRequest().body("El email ya existe");
        }
        Usuario created = userService.registerUser(request.getEmail(), request.getPassword(), Usuario.Rol.USUARIO);
        return ResponseEntity.ok(new UserInfoResponse(created.getId(), created.getEmail(), created.getRol().name()));
    }

    @GetMapping("/users/lookup")
    public ResponseEntity<?> lookupByEmail(@RequestParam String email) {
        return userService.findByEmail(email)
                .map(u -> ResponseEntity.ok(new UserInfoResponse(u.getId(), u.getEmail(), u.getRol().name())))
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/me")
    public ResponseEntity<?> me(Principal principal) {
        if (principal == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String token = (String) auth.getCredentials();
        Long userId = jwtUtil.extractUserId(token);
        String email = jwtUtil.extractEmail(token);
        String rol = jwtUtil.extractRol(token);
        return ResponseEntity.ok(new UserInfoResponse(userId, email, rol));
    }

    public record UserInfoResponse(Long userId, String email, String rol) {}
}