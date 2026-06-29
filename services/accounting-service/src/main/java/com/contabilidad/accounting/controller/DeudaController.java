package com.contabilidad.accounting.controller;

import com.contabilidad.accounting.dto.DeudaRequest;
import com.contabilidad.accounting.dto.DeudaResponse;
import com.contabilidad.accounting.dto.SaldoResponse;
import com.contabilidad.accounting.entity.Deuda;
import com.contabilidad.accounting.service.DeudaService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/deudas")
public class DeudaController {
    @Autowired private DeudaService deudaService;

    @PostMapping
    public ResponseEntity<DeudaResponse> crearDeuda(@RequestBody DeudaRequest request) {
        return ResponseEntity.ok(deudaService.registrarDeuda(request));
    }

    @GetMapping("/cliente/{clienteId}")
    public List<DeudaResponse> listarDeudas(@PathVariable Long clienteId) {
        return deudaService.listarDeudasPorCliente(clienteId);
    }

    @GetMapping("/saldo/{clienteId}")
    public SaldoResponse saldoCliente(@PathVariable Long clienteId) {
        return deudaService.obtenerSaldoCliente(clienteId);
    }
}