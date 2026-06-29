package com.contabilidad.customer.controller;

import com.contabilidad.customer.entity.Contador;
import com.contabilidad.customer.service.ContadorService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/contadores")
public class ContadorController {
    @Autowired
    private ContadorService contadorService;
    @PostMapping
    public ResponseEntity<?> create(@RequestBody Contador contador) {
        return ResponseEntity.ok(contadorService.createContador(contador));
    }
    @GetMapping
    public List<Contador> getAll() {
        return contadorService.getAllContadores();
    }
}