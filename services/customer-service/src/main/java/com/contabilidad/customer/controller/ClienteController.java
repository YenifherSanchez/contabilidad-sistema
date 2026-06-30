package com.contabilidad.customer.controller;

import com.contabilidad.customer.dto.ClienteRequest;
import com.contabilidad.customer.dto.ClienteResponse;
import com.contabilidad.customer.entity.Cliente;
import com.contabilidad.customer.entity.Contador;
import com.contabilidad.customer.repository.ContadorRepository;
import com.contabilidad.customer.repository.ClienteRepository;
import com.contabilidad.customer.service.ClienteService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/clientes")
@RequiredArgsConstructor
public class ClienteController {

    private final ClienteService clienteService;
    private final ContadorRepository contadorRepository;
    private final ClienteRepository clienteRepository;

    // ✅ LISTAR CLIENTES CON PAGINACIÓN Y FILTROS
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','CONTADOR')")
    public ResponseEntity<Page<ClienteResponse>> getAll(
            @RequestParam(required = false) String ruc,
            @RequestParam(required = false) String razonSocial,
            @RequestParam(required = false) String email,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "asc") String sortDir) {

        Pageable pageable = PageRequest.of(page, size, Sort.Direction.fromString(sortDir), sortBy);
        Page<Cliente> clientes = clienteService.findAllWithFilters(ruc, razonSocial, email, pageable);
        return ResponseEntity.ok(clientes.map(clienteService::mapToResponse));
    }

    @GetMapping("/usuario/{userId}")
    @PreAuthorize("hasAnyRole('ADMIN','CONTADOR','USUARIO','INTERNAL')")
    public ResponseEntity<?> getByUserId(@PathVariable Long userId, Authentication auth) {
        if (auth == null || !auth.isAuthenticated()) {
            return ResponseEntity.status(401).body("No autenticado");
        }

        Long tokenUserId = (Long) auth.getPrincipal();
        String rol = auth.getAuthorities().iterator().next().getAuthority().replace("ROLE_", "");

        if ("ADMIN".equals(rol) || "CONTADOR".equals(rol)) {
            return clienteService.getClienteByUserId(userId)
                    .map(clienteService::mapToResponse)
                    .map(ResponseEntity::ok)
                    .orElse(ResponseEntity.notFound().build());
        }

        if ("USUARIO".equals(rol)) {
            if (!tokenUserId.equals(userId)) {
                return ResponseEntity.status(403).body("No autorizado para ver este cliente");
            }
            return clienteService.getClienteByUserId(userId)
                    .map(clienteService::mapToResponse)
                    .map(ResponseEntity::ok)
                    .orElse(ResponseEntity.notFound().build());
        }

        return ResponseEntity.status(403).body("Rol no permitido");
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getById(@PathVariable Long id, Authentication auth) {
        return clienteService.getClienteById(id)
                .map(cliente -> {
                    if (auth == null) {
                        return ResponseEntity.ok(clienteService.mapToResponse(cliente));
                    }
                    if (auth.getPrincipal() instanceof String) {
                        return ResponseEntity.ok(clienteService.mapToResponse(cliente));
                    }
                    Long userId = (Long) auth.getPrincipal();
                    String rol = auth.getAuthorities().iterator().next().getAuthority().replace("ROLE_", "");
                    if ("ADMIN".equals(rol))
                        return ResponseEntity.ok(clienteService.mapToResponse(cliente));
                    if ("CONTADOR".equals(rol)) {
                        Contador contador = contadorRepository.findByUserId(userId).orElse(null);
                        if (contador != null && cliente.getContador() != null &&
                                cliente.getContador().getId().equals(contador.getId())) {
                            return ResponseEntity.ok(clienteService.mapToResponse(cliente));
                        }
                    }
                    if ("USUARIO".equals(rol) && cliente.getUserId() != null &&
                            cliente.getUserId().equals(userId)) {
                        return ResponseEntity.ok(clienteService.mapToResponse(cliente));
                    }
                    return ResponseEntity.status(403).build();
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/ruc/{ruc}")
    public ResponseEntity<?> getByRuc(@PathVariable String ruc, Authentication auth) {
        return clienteService.getClienteByRuc(ruc)
                .map(cliente -> {
                    if (auth == null) {
                        return ResponseEntity.ok(clienteService.mapToResponse(cliente));
                    }
                    if (auth.getPrincipal() instanceof String) {
                        return ResponseEntity.ok(clienteService.mapToResponse(cliente));
                    }
                    Long userId = (Long) auth.getPrincipal();
                    String rol = auth.getAuthorities().iterator().next().getAuthority().replace("ROLE_", "");
                    if ("ADMIN".equals(rol))
                        return ResponseEntity.ok(clienteService.mapToResponse(cliente));
                    if ("CONTADOR".equals(rol)) {
                        Contador contador = contadorRepository.findByUserId(userId).orElse(null);
                        if (contador != null && cliente.getContador() != null &&
                                cliente.getContador().getId().equals(contador.getId())) {
                            return ResponseEntity.ok(clienteService.mapToResponse(cliente));
                        }
                    }
                    if ("USUARIO".equals(rol) && cliente.getUserId() != null &&
                            cliente.getUserId().equals(userId)) {
                        return ResponseEntity.ok(clienteService.mapToResponse(cliente));
                    }
                    return ResponseEntity.status(403).build();
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','CONTADOR')")
    public ResponseEntity<ClienteResponse> create(
            @Valid @RequestBody ClienteRequest request,
            Authentication auth,
            @RequestHeader("Authorization") String authorization) {
        Long userId = (Long) auth.getPrincipal();
        String rol = auth.getAuthorities().iterator().next().getAuthority().replace("ROLE_", "");

        if ("CONTADOR".equals(rol)) {
            contadorRepository.findByUserId(userId)
                    .orElseThrow(() -> new RuntimeException("Contador no encontrado. Contacte al administrador."));
        }

        Cliente cliente = clienteService.createCliente(request, authorization);

        if ("CONTADOR".equals(rol)) {
            Contador contador = contadorRepository.findByUserId(userId).orElseThrow();
            cliente.setContador(contador);
            cliente = clienteRepository.save(cliente);
        }

        return ResponseEntity.ok(clienteService.mapToResponse(cliente));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','CONTADOR')")
    public ResponseEntity<ClienteResponse> update(@PathVariable Long id,
                                                   @Valid @RequestBody ClienteRequest request,
                                                   Authentication auth) {
        Cliente cliente = clienteService.updateCliente(id, request);
        return ResponseEntity.ok(clienteService.mapToResponse(cliente));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        clienteService.softDelete(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/me")
    @PreAuthorize("hasRole('USUARIO')")
    public ResponseEntity<?> getMyProfile(Authentication auth) {
        Long userId = (Long) auth.getPrincipal();
        return clienteService.getClienteByUserId(userId)
                .map(clienteService::mapToResponse)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
}