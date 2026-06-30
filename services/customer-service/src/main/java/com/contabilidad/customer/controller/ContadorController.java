package com.contabilidad.customer.controller;

import com.contabilidad.customer.dto.ContadorRequest;
import com.contabilidad.customer.entity.Contador;
import com.contabilidad.customer.service.ContadorService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/contadores")
public class ContadorController {
    @Autowired
    private ContadorService contadorService;

    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Contador> create(@Valid @RequestBody ContadorRequest request) {
        Contador contador = new Contador();
        contador.setNombre(request.getNombre());
        contador.setEmail(request.getEmail());
        contador.setTelefono(request.getTelefono());
        contador.setUserId(request.getUserId());
        return ResponseEntity.ok(contadorService.createContador(contador));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'CONTADOR')")
    public List<Contador> getAll() {
        return contadorService.getAllContadores();
    }
}
