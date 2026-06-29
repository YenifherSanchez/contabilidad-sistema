package com.contabilidad.accounting.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController; // ✅ AGREGAR ESTE IMPORT

import com.contabilidad.accounting.dto.CobroRequest;
import com.contabilidad.accounting.dto.CobroResponse;
import com.contabilidad.accounting.service.CobroService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/cobros")
@RequiredArgsConstructor
public class CobroController {
    private final CobroService cobroService;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','CONTADOR')")
    public ResponseEntity<List<CobroResponse>> listarCobros() {
        return ResponseEntity.ok(cobroService.listarCobros());
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','CONTADOR')")
    public ResponseEntity<?> registrarCobro(@RequestBody CobroRequest request) {
        cobroService.registrarCobro(request);
        // ✅ Devolver JSON en lugar de String
        return ResponseEntity.ok(Map.of("mensaje", "Cobro registrado exitosamente"));
    }
}